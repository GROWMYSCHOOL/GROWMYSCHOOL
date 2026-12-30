import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Enquiry,
  ErpRecord,
  RoleKey,
  RouteDef,
  School,
  Staff,
  Student,
} from '../types';
import { ALL_ROUTES, ROUTE_BY_SLUG } from '../data/routes';
import {
  SEED_ENQUIRIES,
  SEED_RECORDS,
  SEED_SCHOOLS,
  SEED_STAFF,
  SEED_STUDENTS,
} from '../data/seedData';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testConnection,
} from '../firebase';

interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'error';
}

interface AppContextValue {
  user: User | null;
  authReady: boolean;
  isLiveCloud: boolean;
  isSyncing: boolean;
  signInError: string | null;
  activeRole: RoleKey;
  setActiveRole: (role: RoleKey) => void;
  activeSchoolId: string;
  setActiveSchoolId: (schoolId: string) => void;
  activeSchool: School;
  schools: School[];
  students: Student[];
  staff: Staff[];
  enquiries: Enquiry[];
  records: ErpRecord[];
  currentPath: string;
  currentRoute: RouteDef;
  navigate: (slug: string) => void;
  routeFinderOpen: boolean;
  setRouteFinderOpen: (open: boolean) => void;
  isDark: boolean;
  toggleTheme: () => void;
  toasts: ToastItem[];
  notify: (message: string, tone?: ToastItem['tone']) => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  syncDemoToFirestore: () => Promise<void>;
  addSchool: (school: Omit<School, 'id'>) => Promise<void>;
  updateSchool: (id: string, patch: Partial<School>) => Promise<void>;
  addStudent: (student: Omit<Student, 'id' | 'schoolId'>) => Promise<void>;
  updateStudent: (id: string, patch: Partial<Student>) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  addStaff: (member: Omit<Staff, 'id' | 'schoolId'>) => Promise<void>;
  updateStaff: (id: string, patch: Partial<Staff>) => Promise<void>;
  addEnquiry: (enquiry: Omit<Enquiry, 'id' | 'schoolId'>) => Promise<void>;
  updateEnquiryStage: (id: string, stage: Enquiry['stage']) => Promise<void>;
  addRecord: (record: Omit<ErpRecord, 'id' | 'schoolId'>) => Promise<void>;
  updateRecordStatus: (id: string, status: string) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function normalizeHash(): string {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === '') return '/';
  return raw.startsWith('/') ? raw : `/${raw}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isLiveCloud, setIsLiveCloud] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  const [activeRole, setActiveRoleState] = useState<RoleKey>('school_admin');
  const [activeSchoolId, setActiveSchoolId] = useState<string>(SEED_SCHOOLS[0].id);

  const [schools, setSchools] = useState<School[]>(SEED_SCHOOLS);
  const [students, setStudents] = useState<Student[]>(SEED_STUDENTS);
  const [staff, setStaff] = useState<Staff[]>(SEED_STAFF);
  const [enquiries, setEnquiries] = useState<Enquiry[]>(SEED_ENQUIRIES);
  const [records, setRecords] = useState<ErpRecord[]>(SEED_RECORDS);

  const [currentPath, setCurrentPath] = useState<string>(() => normalizeHash());
  const [routeFinderOpen, setRouteFinderOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('gms-theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('gms-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  const notify = useCallback((message: string, tone: ToastItem['tone'] = 'info') => {
    const id = makeSafeId('t');
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const navigate = useCallback((slug: string) => {
    const next = slug.startsWith('/') ? slug : `/${slug}`;
    window.location.hash = next;
    setCurrentPath(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    testConnection().catch(() => undefined);
    const onHash = () => setCurrentPath(normalizeHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setRouteFinderOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setRouteFinderOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const loadSchoolDataFromCloud = useCallback(async (uid: string, schoolId: string) => {
    setIsSyncing(true);
    try {
      const studentsPath = `schools/${schoolId}/students`;
      const staffPath = `schools/${schoolId}/staff`;
      const enquiriesPath = `schools/${schoolId}/enquiries`;
      const recordsPath = `schools/${schoolId}/records`;

      const [stuSnap, stfSnap, enqSnap, recSnap] = await Promise.all([
        getDocs(query(collection(db, studentsPath), limit(100))),
        getDocs(query(collection(db, staffPath), limit(100))),
        getDocs(query(collection(db, enquiriesPath), limit(100))),
        getDocs(query(collection(db, recordsPath), limit(200))),
      ]);

      if (!stuSnap.empty) {
        setStudents(stuSnap.docs.map((d) => d.data() as Student));
      }
      if (!stfSnap.empty) {
        setStaff(stfSnap.docs.map((d) => d.data() as Staff));
      }
      if (!enqSnap.empty) {
        setEnquiries(enqSnap.docs.map((d) => d.data() as Enquiry));
      }
      if (!recSnap.empty) {
        setRecords(recSnap.docs.map((d) => d.data() as ErpRecord));
      }
      if (!stuSnap.empty || !stfSnap.empty || !enqSnap.empty || !recSnap.empty) {
        setIsLiveCloud(true);
      }
      void uid;
    } catch {
      // School may not yet be synced to Firestore for this user
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          const schoolSnap = await getDocs(
            query(collection(db, 'schools'), limit(25))
          );
          if (!schoolSnap.empty) {
            const loadedSchools = schoolSnap.docs.map((d) => d.data() as School);
            setSchools(loadedSchools);
            const firstId = loadedSchools[0].id;
            setActiveSchoolId(firstId);
            await loadSchoolDataFromCloud(nextUser.uid, firstId);
            setIsLiveCloud(true);
          }
        } catch {
          // Demo preview remains usable until user syncs their tenant
        }
      } else {
        setIsLiveCloud(false);
      }
    });
    return unsub;
  }, [loadSchoolDataFromCloud]);

  const setActiveRole = useCallback(
    (role: RoleKey) => {
      setActiveRoleState(role);
      notify(`Workspace switched to ${role.replace('_', ' ')}`, 'info');
    },
    [notify]
  );

  const signInWithGoogle = useCallback(async () => {
    setSignInError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const u = cred.user;
      const userPath = `users/${u.uid}`;
      try {
        await setDoc(
          doc(db, userPath),
          {
            uid: u.uid,
            displayName: (u.displayName || 'School Leader').slice(0, 120),
            activeSchoolId,
            activeRole: u.email === 'ashu0828584@gmail.com' ? 'super_admin' : 'school_admin',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        await setDoc(
          doc(db, `users/${u.uid}/private/info`),
          {
            uid: u.uid,
            email: u.email || '',
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, userPath);
      }
      notify(`Signed in as ${u.displayName || u.email}`, 'success');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in right now.';
      setSignInError(msg);
      notify('Sign-in was cancelled or blocked.', 'error');
    }
  }, [activeSchoolId, notify]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setIsLiveCloud(false);
    notify('Signed out. Viewing local demo preview.', 'info');
  }, [notify]);

  const syncDemoToFirestore = useCallback(async () => {
    if (!user) {
      notify('Sign in with Google first to save records to Firestore.', 'info');
      return;
    }
    setIsSyncing(true);
    const schoolId = activeSchoolId;
    try {
      const targetSchool = schools.find((s) => s.id === schoolId) || SEED_SCHOOLS[0];
      await setDoc(doc(db, 'schools', targetSchool.id), {
        id: targetSchool.id,
        name: targetSchool.name,
        code: targetSchool.code,
        city: targetSchool.city,
        board: targetSchool.board,
        plan: targetSchool.plan,
        status: targetSchool.status,
        primaryColor: targetSchool.primaryColor || '#0B3966',
        tagline: targetSchool.tagline || 'Where Every Mind Finds Its Universe',
        domain: targetSchool.domain || `${targetSchool.id}.growmyschool.app`,
        studentCount: targetSchool.studentCount || 1248,
        teacherCount: targetSchool.teacherCount || 84,
        ownerUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'schools', targetSchool.id, 'members', user.uid), {
        uid: user.uid,
        schoolId: targetSchool.id,
        role: 'school_admin',
        displayName: (user.displayName || 'School Admin').slice(0, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const batch = writeBatch(db);
      SEED_STUDENTS.slice(0, 5).forEach((s) => {
        batch.set(doc(db, 'schools', targetSchool.id, 'students', s.id), {
          ...s,
          schoolId: targetSchool.id,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      SEED_STAFF.slice(0, 3).forEach((st) => {
        batch.set(doc(db, 'schools', targetSchool.id, 'staff', st.id), {
          ...st,
          schoolId: targetSchool.id,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      SEED_ENQUIRIES.slice(0, 2).forEach((e) => {
        batch.set(doc(db, 'schools', targetSchool.id, 'enquiries', e.id), {
          ...e,
          schoolId: targetSchool.id,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      setIsLiveCloud(true);
      await loadSchoolDataFromCloud(user.uid, targetSchool.id);
      notify('Sample school data synced to Firestore.', 'success');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `schools/${schoolId}`);
      } catch {
        notify('Cloud sync failed. Verify sign-in permissions.', 'error');
      }
    } finally {
      setIsSyncing(false);
    }
  }, [activeSchoolId, loadSchoolDataFromCloud, notify, schools, user]);

  const addSchool = useCallback(
    async (schoolInput: Omit<School, 'id'>) => {
      const id = makeSafeId('sch');
      const newSchool: School = { ...schoolInput, id };
      setSchools((prev) => [newSchool, ...prev]);
      if (user) {
        try {
          await setDoc(doc(db, 'schools', id), {
            ...newSchool,
            ownerUid: user.uid,
            studentCount: Number(newSchool.studentCount || 0),
            teacherCount: Number(newSchool.teacherCount || 0),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setIsLiveCloud(true);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `schools/${id}`);
        }
      }
      notify(`Added school tenant "${newSchool.name}".`, 'success');
    },
    [notify, user]
  );

  const updateSchool = useCallback(
    async (id: string, patch: Partial<School>) => {
      setSchools((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
      if (user && isLiveCloud) {
        try {
          await updateDoc(doc(db, 'schools', id), {
            ...patch,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `schools/${id}`);
        }
      }
      notify('School settings saved.', 'success');
    },
    [isLiveCloud, notify, user]
  );

  const addStudent = useCallback(
    async (studentInput: Omit<Student, 'id' | 'schoolId'>) => {
      const id = makeSafeId('stu');
      const item: Student = { ...studentInput, id, schoolId: activeSchoolId };
      setStudents((prev) => [item, ...prev]);
      if (user && isLiveCloud) {
        try {
          await setDoc(doc(db, 'schools', activeSchoolId, 'students', id), {
            ...item,
            ownerUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `schools/${activeSchoolId}/students/${id}`);
        }
      }
      notify(`Enrolled ${item.name} (${item.grade} ${item.section}).`, 'success');
    },
    [activeSchoolId, isLiveCloud, notify, user]
  );

  const updateStudent = useCallback(
    async (id: string, patch: Partial<Student>) => {
      setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
      if (user && isLiveCloud) {
        try {
          await updateDoc(doc(db, 'schools', activeSchoolId, 'students', id), {
            ...patch,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `schools/${activeSchoolId}/students/${id}`);
        }
      }
      notify('Student record updated.', 'success');
    },
    [activeSchoolId, isLiveCloud, notify, user]
  );

  const deleteStudent = useCallback(
    async (id: string) => {
      setStudents((prev) => prev.filter((s) => s.id !== id));
      if (user && isLiveCloud) {
        try {
          await deleteDoc(doc(db, 'schools', activeSchoolId, 'students', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `schools/${activeSchoolId}/students/${id}`);
        }
      }
      notify('Student removed from roster.', 'info');
    },
    [activeSchoolId, isLiveCloud, notify, user]
  );

  const addStaff = useCallback(
    async (memberInput: Omit<Staff, 'id' | 'schoolId'>) => {
      const id = makeSafeId('stf');
      const item: Staff = { ...memberInput, id, schoolId: activeSchoolId };
      setStaff((prev) => [item, ...prev]);
      if (user && isLiveCloud) {
        try {
          await setDoc(doc(db, 'schools', activeSchoolId, 'staff', id), {
            ...item,
            ownerUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `schools/${activeSchoolId}/staff/${id}`);
        }
      }
      notify(`Added ${item.name} to faculty directory.`, 'success');
    },
    [activeSchoolId, isLiveCloud, notify, user]
  );

  const updateStaff = useCallback(
    async (id: string, patch: Partial<Staff>) => {
      setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
      if (user && isLiveCloud) {
        try {
          await updateDoc(doc(db, 'schools', activeSchoolId, 'staff', id), {
            ...patch,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `schools/${activeSchoolId}/staff/${id}`);
        }
      }
      notify('Staff record updated.', 'success');
    },
    [activeSchoolId, isLiveCloud, notify, user]
  );

  const addEnquiry = useCallback(
    async (enqInput: Omit<Enquiry, 'id' | 'schoolId'>) => {
      const id = makeSafeId('enq');
      const item: Enquiry = { ...enqInput, id, schoolId: activeSchoolId };
      setEnquiries((prev) => [item, ...prev]);
      if (user && isLiveCloud) {
        try {
          await setDoc(doc(db, 'schools', activeSchoolId, 'enquiries', id), {
            ...item,
            ownerUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `schools/${activeSchoolId}/enquiries/${id}`);
        }
      }
      notify(`Admission enquiry logged for ${item.studentName}.`, 'success');
    },
    [activeSchoolId, isLiveCloud, notify, user]
  );

  const updateEnquiryStage = useCallback(
    async (id: string, stage: Enquiry['stage']) => {
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, stage } : e)));
      if (user && isLiveCloud) {
        try {
          await updateDoc(doc(db, 'schools', activeSchoolId, 'enquiries', id), {
            stage,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `schools/${activeSchoolId}/enquiries/${id}`);
        }
      }
      notify(`Moved application to ${stage}.`, 'success');
    },
    [activeSchoolId, isLiveCloud, notify, user]
  );

  const addRecord = useCallback(
    async (recInput: Omit<ErpRecord, 'id' | 'schoolId'>) => {
      const id = makeSafeId('rec');
      const item: ErpRecord = { ...recInput, id, schoolId: activeSchoolId };
      setRecords((prev) => [item, ...prev]);
      if (user && isLiveCloud) {
        try {
          await setDoc(doc(db, 'schools', activeSchoolId, 'records', id), {
            ...item,
            ownerUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `schools/${activeSchoolId}/records/${id}`);
        }
      }
      notify(`Saved "${item.title}".`, 'success');
    },
    [activeSchoolId, isLiveCloud, notify, user]
  );

  const updateRecordStatus = useCallback(
    async (id: string, status: string) => {
      setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      if (user && isLiveCloud) {
        try {
          await updateDoc(doc(db, 'schools', activeSchoolId, 'records', id), {
            status,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `schools/${activeSchoolId}/records/${id}`);
        }
      }
      notify(`Status updated to ${status}.`, 'success');
    },
    [activeSchoolId, isLiveCloud, notify, user]
  );

  const deleteRecord = useCallback(
    async (id: string) => {
      setRecords((prev) => prev.filter((r) => r.id !== id));
      if (user && isLiveCloud) {
        try {
          await deleteDoc(doc(db, 'schools', activeSchoolId, 'records', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `schools/${activeSchoolId}/records/${id}`);
        }
      }
      notify('Record deleted.', 'info');
    },
    [activeSchoolId, isLiveCloud, notify, user]
  );

  const activeSchool = useMemo(
    () => schools.find((s) => s.id === activeSchoolId) || schools[0] || SEED_SCHOOLS[0],
    [activeSchoolId, schools]
  );

  const currentRoute = useMemo(
    () => ROUTE_BY_SLUG[currentPath] || ROUTE_BY_SLUG['/404'] || ALL_ROUTES[0],
    [currentPath]
  );

  const value: AppContextValue = {
    user,
    authReady,
    isLiveCloud,
    isSyncing,
    signInError,
    activeRole,
    setActiveRole,
    activeSchoolId,
    setActiveSchoolId,
    activeSchool,
    schools,
    students,
    staff,
    enquiries,
    records,
    currentPath,
    currentRoute,
    navigate,
    routeFinderOpen,
    setRouteFinderOpen,
    isDark,
    toggleTheme,
    toasts,
    notify,
    signInWithGoogle,
    signOutUser,
    syncDemoToFirestore,
    addSchool,
    updateSchool,
    addStudent,
    updateStudent,
    deleteStudent,
    addStaff,
    updateStaff,
    addEnquiry,
    updateEnquiryStage,
    addRecord,
    updateRecordStatus,
    deleteRecord,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
