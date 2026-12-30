export type RoleKey =
  | 'super_admin'
  | 'school_admin'
  | 'principal'
  | 'teacher'
  | 'student'
  | 'parent'
  | 'accountant'
  | 'librarian'
  | 'transport_manager';

export type SectionKey =
  | 'public'
  | 'admissions'
  | 'admin'
  | 'teacher'
  | 'student'
  | 'parent'
  | 'super_admin'
  | 'advanced'
  | 'auth';

export interface RouteDef {
  id: number;
  title: string;
  slug: string;
  section: SectionKey;
  group: string;
  summary: string;
  moduleKey?: string;
}

export interface School {
  id: string;
  name: string;
  code: string;
  city: string;
  board: string;
  plan: 'Seed' | 'Sprout' | 'Universe' | 'Enterprise';
  status: 'active' | 'trial' | 'paused';
  primaryColor?: string;
  tagline?: string;
  domain?: string;
  studentCount?: number;
  teacherCount?: number;
  ownerUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Student {
  id: string;
  schoolId: string;
  admissionNo: string;
  name: string;
  grade: string;
  section: string;
  rollNo?: string;
  house?: string;
  attendancePct?: number;
  feeStatus: 'Paid' | 'Partial' | 'Due' | 'Pending';
  gpa?: number;
  ownerUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Staff {
  id: string;
  schoolId: string;
  empId: string;
  name: string;
  department: string;
  subject?: string;
  roleTitle: string;
  status: 'Active' | 'On Leave' | 'Inactive';
  ownerUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Enquiry {
  id: string;
  schoolId: string;
  studentName: string;
  grade: string;
  parentName: string;
  stage:
    | 'New Lead'
    | 'Tour Scheduled'
    | 'Test Pending'
    | 'Interview'
    | 'Offered'
    | 'Confirmed'
    | 'Waitlisted';
  followUpDate?: string;
  notes?: string;
  ownerUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ErpRecord {
  id: string;
  schoolId: string;
  module: string;
  title: string;
  subtitle?: string;
  category?: string;
  status: string;
  amount?: number;
  dateLabel?: string;
  ownerUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const ROLE_LABELS: Record<RoleKey, string> = {
  super_admin: 'Super Admin',
  school_admin: 'School Admin',
  principal: 'Principal',
  teacher: 'Teacher',
  student: 'Student',
  parent: 'Parent',
  accountant: 'Accountant',
  librarian: 'Librarian',
  transport_manager: 'Transport Manager',
};

export const SECTION_LABELS: Record<SectionKey, string> = {
  public: 'Public Website',
  admissions: 'Admission & CRM',
  admin: 'School Admin ERP',
  teacher: 'Teacher Portal',
  student: 'Student Portal',
  parent: 'Parent Portal',
  super_admin: 'Super Admin SaaS',
  advanced: 'Advanced Modules',
  auth: 'Account & Utility',
};
