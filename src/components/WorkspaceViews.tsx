import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Plus,
  Search,
  Trash2,
  Printer,
  Check,
  Loader2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ENROLLMENT_SERIES,
  SAAS_REVENUE_SERIES,
  SUBJECT_MASTERY_SERIES,
  TIMETABLE_DATA,
} from '../data/seedData';
import { Enquiry, School, Student } from '../types';
import { ProceduralGardenCanvas } from './ProceduralGardenCanvas';
import { InteractiveOrbitExplorer } from './InteractiveOrbitExplorer';
import { AdvancedModules } from './AdvancedModules';
import { AiIntelligenceDashboard } from './AiIntelligenceDashboard';

const ENQUIRY_STAGES: Enquiry['stage'][] = [
  'New Lead',
  'Tour Scheduled',
  'Test Pending',
  'Interview',
  'Offered',
  'Confirmed',
  'Waitlisted',
];

function KpiCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 transition-colors">
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <p className="font-display text-2xl sm:text-3xl font-bold text-[#062849] dark:text-white tabular-nums mt-1.5">
        {value}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{sub}</p>
    </div>
  );
}

const INPUT_CLS =
  'mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:border-[#0B3966] dark:focus:border-sky-400';

const SELECT_CLS =
  'mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#0B3966] dark:focus:border-sky-400';

export function WorkspaceViews() {
  const {
    currentRoute,
    navigate,
    activeSchool,
    schools,
    students,
    staff,
    enquiries,
    records,
    isDark,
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
    notify,
  } = useApp();

  const slug = currentRoute.slug;
  const section = currentRoute.section;

  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('All');

  const [stuName, setStuName] = useState('');
  const [stuGrade, setStuGrade] = useState('Grade 9');
  const [stuSection, setStuSection] = useState('A');
  const [stuHouse, setStuHouse] = useState('Cedar');

  const [stfName, setStfName] = useState('');
  const [stfDept, setStfDept] = useState('Sciences');
  const [stfRole, setStfRole] = useState('Faculty');

  const [enqStudent, setEnqStudent] = useState('');
  const [enqParent, setEnqParent] = useState('');
  const [enqGrade, setEnqGrade] = useState('Grade 1');
  const [enqNotes, setEnqNotes] = useState('');

  const [recTitle, setRecTitle] = useState('');
  const [recSub, setRecSub] = useState('');
  const [recAmount, setRecAmount] = useState('');
  const [recDate, setRecDate] = useState('Today');

  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>({});

  const [schName, setSchName] = useState('');
  const [schCity, setSchCity] = useState('');
  const [schCode, setSchCode] = useState('');
  const [schBoard] = useState('CBSE');
  const [schPlan, setSchPlan] = useState<School['plan']>('Sprout');

  const [settingTagline, setSettingTagline] = useState(activeSchool.tagline || '');
  const [settingCity, setSettingCity] = useState(activeSchool.city);

  const [hwTopic, setHwTopic] = useState('');
  const [hwSubject, setHwSubject] = useState('Science');
  const [hwLoading, setHwLoading] = useState(false);
  const [hwPack, setHwPack] = useState<{ title: string; objective: string; instructions: string[] } | null>(null);
  const [hwError, setHwError] = useState<string | null>(null);

  const [execTab, setExecTab] = useState<'overview' | 'intelligence'>('overview');

  const gridStroke = isDark ? '#1E293B' : '#E2E8F0';
  const tickColor = isDark ? '#94A3B8' : '#475569';
  const chartStroke = isDark ? '#38BDF8' : '#0B3966';
  const tooltipStyle = isDark
    ? { backgroundColor: '#0F172A', border: '1px solid #334155', color: '#F1F5F9', borderRadius: 8 }
    : { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', color: '#0B1F36', borderRadius: 8 };

  if (
    section === 'advanced' &&
    [
      '/advanced/ai-assistant',
      '/advanced/ai-intelligence',
      '/advanced/ai-performance',
      '/advanced/student-id',
      '/advanced/visitor-pass',
      '/advanced/certificates',
      '/advanced/qr-verify',
      '/advanced/visitor-register',
      '/advanced/transport-tracking',
      '/advanced/quizzes',
      '/advanced/online-exams',
      '/advanced/whatsapp',
    ].includes(slug)
  ) {
    return <AdvancedModules />;
  }

  if (slug === '/student/learning-universe') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#062849] dark:text-white">My Learning Universe</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Tune contour smoothness and spacing to explore your courses, badges, mastery nodes, and goals.
          </p>
        </div>
        <ProceduralGardenCanvas initialMode="universe" onNavigate={navigate} />
      </div>
    );
  }

  if (
    [
      '/admin/dashboard',
      '/admin/reports',
      '/teacher/dashboard',
      '/student/dashboard',
      '/student/analytics',
      '/student/progress-journey',
      '/student/skills',
      '/parent/dashboard',
      '/super/dashboard',
      '/super/revenue',
      '/super/analytics',
      '/admissions/reports',
    ].includes(slug)
  ) {
    const isSuper = section === 'super_admin';
    const isAdmin = section === 'admin';
    const isStudent = section === 'student';
    const supportsAiIntel = isSuper || isAdmin;
    const dueCount = students.filter((s) => s.feeStatus === 'Due' || s.feeStatus === 'Pending').length;
    const avgAttendance =
      students.reduce((sum, s) => sum + (s.attendancePct || 95), 0) / Math.max(1, students.length);
    const flaggedRiskCount = students.filter(
      (s) => (s.attendancePct ?? 95) < 93 || (s.gpa ?? 8.8) < 8.6
    ).length;

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {activeSchool.name} <span aria-hidden="true">·</span> {activeSchool.city}
            </p>
            <h1 className="font-display text-3xl font-bold text-[#062849] dark:text-white mt-0.5">
              {currentRoute.title}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {supportsAiIntel && (
              <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setExecTab('overview')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    execTab === 'overview'
                      ? 'bg-white dark:bg-slate-900 text-[#062849] dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#062849] dark:hover:text-white'
                  }`}
                >
                  Executive Overview
                </button>
                <button
                  type="button"
                  onClick={() => setExecTab('intelligence')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    execTab === 'intelligence'
                      ? 'bg-[#0B3966] dark:bg-sky-500 text-white dark:text-slate-950 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-[#062849] dark:hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Intelligence
                </button>
              </div>
            )}
            {isSuper ? (
              <button
                type="button"
                onClick={() => navigate('/super/add-school')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer whitespace-nowrap"
              >
                Add New School
              </button>
            ) : !supportsAiIntel ? (
              <button
                type="button"
                onClick={() => navigate('/advanced/ai-intelligence')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Run AI Insights
              </button>
            ) : null}
          </div>
        </div>

        {supportsAiIntel && execTab === 'intelligence' ? (
          <AiIntelligenceDashboard mode={isSuper ? 'super_admin' : 'principal'} />
        ) : (
        <>
        {supportsAiIntel && (
          <div className="bg-slate-900 dark:bg-slate-900/95 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-white">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">
                  AI Risk Watch · <span className="text-amber-300 tabular-nums">{flaggedRiskCount} learner{flaggedRiskCount === 1 ? '' : 's'}</span> flagged below 93% attendance or 8.6 GPA
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  Open interactive risk thresholds, performance scatter matrix, and Gemini AI intervention briefs.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setExecTab('intelligence')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Open AI Intelligence
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {isSuper ? (
            <>
              <KpiCard label="Onboarded Schools" value={String(schools.length)} sub="Active multi-tenant workspaces" />
              <KpiCard label="Total Learners" value={schools.reduce((a, b) => a + (b.studentCount || 0), 0).toLocaleString()} sub="Across all campuses" />
              <KpiCard label="Monthly Recurring" value="₹3.74L" sub="+14.7% vs last month" />
              <KpiCard label="Active Educators" value={schools.reduce((a, b) => a + (b.teacherCount || 0), 0).toLocaleString()} sub="Across 4 plans" />
            </>
          ) : isStudent ? (
            <>
              <KpiCard label="My Attendance" value="96.4%" sub="Term 3 running total" />
              <KpiCard label="Academic GPA" value="9.2" sub="Rank top 12% of Grade 9A" />
              <KpiCard label="Active Homework" value={String(records.filter((r) => r.module === 'homework').length)} sub="Due this week" />
              <KpiCard label="Badges Earned" value="14" sub="STEM, Design & Sports" />
            </>
          ) : (
            <>
              <KpiCard label="Active Roster" value={String(students.length)} sub={`${activeSchool.studentCount || 1248} total enrolled`} />
              <KpiCard label="Attendance Avg" value={`${avgAttendance.toFixed(1)}%`} sub="Across tracked sections" />
              <KpiCard label="Admission Leads" value={String(enquiries.length)} sub="Active CRM pipeline" />
              <KpiCard label="Fees Due / Pending" value={String(dueCount)} sub="In current sample cohort" />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <h2 className="font-display text-lg font-semibold text-[#062849] dark:text-white mb-4">
              {isSuper ? 'Monthly Revenue Growth (INR)' : isStudent ? 'Subject Mastery vs Class Average' : 'Enrollment & Attendance Trend'}
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {isStudent ? (
                  <BarChart data={SUBJECT_MASTERY_SERIES}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="subject" tick={{ fontSize: 12, fill: tickColor }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: tickColor }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="score" name="My Score" fill={chartStroke} radius={[6, 6, 0, 0]} />
                    <Bar dataKey="classAvg" name="Class Avg" fill={isDark ? '#334155' : '#CBD5E1'} radius={[6, 6, 0, 0]} />
                  </BarChart>
                ) : isSuper ? (
                  <AreaChart data={SAAS_REVENUE_SERIES}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: tickColor }} />
                    <YAxis tick={{ fontSize: 12, fill: tickColor }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area
                      type="monotone"
                      dataKey="mrr"
                      name="MRR (INR)"
                      stroke={chartStroke}
                      fill={chartStroke}
                      fillOpacity={isDark ? 0.2 : 0.12}
                      strokeWidth={2.5}
                    />
                  </AreaChart>
                ) : (
                  <AreaChart data={ENROLLMENT_SERIES}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: tickColor }} />
                    <YAxis tick={{ fontSize: 12, fill: tickColor }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area
                      type="monotone"
                      dataKey="students"
                      name="Students"
                      stroke={chartStroke}
                      fill={chartStroke}
                      fillOpacity={isDark ? 0.2 : 0.12}
                      strokeWidth={2.5}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#062849] dark:text-white">Quick Actions</h2>
            <div className="space-y-2">
              {[
                ['Student Directory', '/admin/students'],
                ['Mark Attendance', '/teacher/attendance'],
                ['Admission CRM', '/admissions/crm'],
                ['Fee Ledger & Receipts', '/admin/fees'],
                ['Student Learning Universe', '/student/learning-universe'],
                ['Digital Student ID (QR)', '/advanced/student-id'],
                ['AI School Assistant', '/advanced/ai-assistant'],
              ].map(([label, dest]) => (
                <button
                  key={dest}
                  type="button"
                  onClick={() => navigate(dest)}
                  className="w-full text-left px-3.5 py-2.5 text-sm font-medium text-[#062849] dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-[#0B3966] dark:hover:border-sky-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {(slug === '/admin/dashboard' || slug === '/super/dashboard') && (
          <InteractiveOrbitExplorer />
        )}
        </>
        )}
      </div>
    );
  }

  if (slug.includes('timetable')) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h1 className="font-display text-xl font-bold text-[#062849] dark:text-white">{currentRoute.title}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Weekly Schedule · Academic Session 2026–27</p>
          </div>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer">
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4 font-semibold">Time</th>
                <th className="py-3 px-4 font-semibold">Monday</th>
                <th className="py-3 px-4 font-semibold">Tuesday</th>
                <th className="py-3 px-4 font-semibold">Wednesday</th>
                <th className="py-3 px-4 font-semibold">Thursday</th>
                <th className="py-3 px-4 font-semibold">Friday</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {TIMETABLE_DATA.map((row) => (
                <tr key={row.slot} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="py-3 px-4 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">{row.slot}</td>
                  <td className="py-3 px-4 font-medium text-[#062849] dark:text-white">{row.mon}</td>
                  <td className="py-3 px-4">{row.tue}</td>
                  <td className="py-3 px-4">{row.wed}</td>
                  <td className="py-3 px-4">{row.thu}</td>
                  <td className="py-3 px-4">{row.fri}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (slug === '/teacher/attendance' || slug === '/admin/attendance') {
    const handleSaveAttendance = async () => {
      const present = students.filter((s) => (attendanceMap[s.id] || 'Present') === 'Present').length;
      const absent = students.filter((s) => attendanceMap[s.id] === 'Absent').length;
      const late = students.filter((s) => attendanceMap[s.id] === 'Late').length;
      await addRecord({
        module: 'attendance',
        title: `Daily Roll Call — ${new Date().toLocaleDateString()}`,
        subtitle: `${present} Present · ${absent} Absent · ${late} Late`,
        category: 'Roll Call',
        status: 'Recorded',
        dateLabel: 'Today',
      });
    };

    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold text-[#062849] dark:text-white">{currentRoute.title}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Toggle Present, Absent, or Late and save the daily log.</p>
          </div>
          <button
            type="button"
            onClick={handleSaveAttendance}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1B8F3A] rounded-lg cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Save Roll Call
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 text-left">
              <tr>
                <th className="py-3 px-5">Student</th>
                <th className="py-3 px-5">Class</th>
                <th className="py-3 px-5 text-right">Term Avg</th>
                <th className="py-3 px-5 text-right">Mark Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((s) => {
                const st = attendanceMap[s.id] || 'Present';
                return (
                  <tr key={s.id}>
                    <td className="py-3 px-5 font-medium text-[#062849] dark:text-white">{s.name}</td>
                    <td className="py-3 px-5 text-slate-600 dark:text-slate-300">{s.grade} {s.section}</td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums">{s.attendancePct}%</td>
                    <td className="py-3 px-5 text-right">
                      <div className="inline-flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                        {(['Present', 'Absent', 'Late'] as const).map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setAttendanceMap((p) => ({ ...p, [s.id]: status }))}
                            className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                              st === status
                                ? status === 'Present'
                                  ? 'bg-[#1B8F3A] text-white'
                                  : status === 'Absent'
                                    ? 'bg-[#DC2626] text-white'
                                    : 'bg-[#D9820B] text-white'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (['/admin/students', '/admin/student-profile', '/admin/new-admission', '/teacher/students', '/parent/children', '/parent/child-profile'].includes(slug)) {
    const filtered = students.filter((s) => {
      if (gradeFilter !== 'All' && s.grade !== gradeFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        s.grade.toLowerCase().includes(q)
      );
    });

    const handleAddStudent = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!stuName.trim()) return;
      await addStudent({
        admissionNo: `${activeSchool.code.split('-')[0]}-2026-${Math.floor(200 + Math.random() * 700)}`,
        name: stuName.trim(),
        grade: stuGrade,
        section: stuSection,
        house: stuHouse,
        rollNo: String(students.length + 1).padStart(2, '0'),
        attendancePct: 98.0,
        feeStatus: 'Pending',
        gpa: 8.8,
      });
      setStuName('');
    };

    return (
      <div className="space-y-6">
        <form onSubmit={handleAddStudent} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
          <label className="sm:col-span-2 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Student Full Name
            <input required value={stuName} onChange={(e) => setStuName(e.target.value)} placeholder="e.g. Riya Sharma" className={INPUT_CLS} />
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Grade
            <select value={stuGrade} onChange={(e) => setStuGrade(e.target.value)} className={SELECT_CLS}>
              {['Nursery', 'Grade 2', 'Grade 4', 'Grade 6', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Section / House
            <div className="flex gap-2 mt-1">
              <input value={stuSection} onChange={(e) => setStuSection(e.target.value)} className="w-16 px-2 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
              <input value={stuHouse} onChange={(e) => setStuHouse(e.target.value)} className="flex-1 min-w-0 px-2 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
            </div>
          </label>
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer whitespace-nowrap">
            <Plus className="w-4 h-4" />
            Enroll Student
          </button>
        </form>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-3 items-center justify-between">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students..." className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
            </div>
            <select value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)} className="px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
              <option value="All">All Grades</option>
              {Array.from(new Set(students.map((s) => s.grade))).map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4">Admission ID</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4 text-right">Attendance</th>
                  <th className="py-3 px-4 text-right">GPA</th>
                  <th className="py-3 px-4">Fee Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-3 px-4 font-mono text-xs text-slate-500 dark:text-slate-400">{s.admissionNo}</td>
                    <td className="py-3 px-4 font-semibold text-[#062849] dark:text-white">{s.name}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{s.grade} {s.section}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{s.attendancePct}%</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{s.gpa?.toFixed(1)}</td>
                    <td className="py-3 px-4">
                      <select
                        value={s.feeStatus}
                        onChange={(e) => updateStudent(s.id, { feeStatus: e.target.value as Student['feeStatus'] })}
                        className="text-xs font-medium border border-slate-200 dark:border-slate-700 rounded px-2 py-1 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      >
                        <option>Paid</option>
                        <option>Partial</option>
                        <option>Due</option>
                        <option>Pending</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button type="button" onClick={() => deleteStudent(s.id)} className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer" aria-label={`Remove ${s.name}`}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (['/admin/teachers', '/admin/staff'].includes(slug)) {
    const handleAddStaff = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!stfName.trim()) return;
      await addStaff({
        empId: `EMP-${Math.floor(200 + Math.random() * 700)}`,
        name: stfName.trim(),
        department: stfDept,
        roleTitle: stfRole,
        subject: stfDept,
        status: 'Active',
      });
      setStfName('');
    };
    return (
      <div className="space-y-6">
        <form onSubmit={handleAddStaff} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Name
            <input required value={stfName} onChange={(e) => setStfName(e.target.value)} placeholder="e.g. Anjali Rao" className={INPUT_CLS} />
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Department
            <input value={stfDept} onChange={(e) => setStfDept(e.target.value)} className={INPUT_CLS} />
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Role Title
            <input value={stfRole} onChange={(e) => setStfRole(e.target.value)} className={INPUT_CLS} />
          </label>
          <button type="submit" className="py-2.5 px-4 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer">
            Add Member
          </button>
        </form>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {staff.map((m) => (
                <tr key={m.id}>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500 dark:text-slate-400">{m.empId}</td>
                  <td className="py-3 px-4 font-semibold text-[#062849] dark:text-white">{m.name}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{m.department}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{m.roleTitle}</td>
                  <td className="py-3 px-4">
                    <select
                      value={m.status}
                      onChange={(e) => updateStaff(m.id, { status: e.target.value as 'Active' | 'On Leave' | 'Inactive' })}
                      className="text-xs border border-slate-200 dark:border-slate-700 rounded px-2 py-1 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    >
                      <option>Active</option>
                      <option>On Leave</option>
                      <option>Inactive</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (section === 'admissions') {
    const handleAddEnquiry = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!enqStudent.trim() || !enqParent.trim()) return;
      await addEnquiry({
        studentName: enqStudent.trim(),
        parentName: enqParent.trim(),
        grade: enqGrade,
        stage: 'New Lead',
        followUpDate: 'Next Business Day',
        notes: enqNotes.trim(),
      });
      setEnqStudent('');
      setEnqParent('');
      setEnqNotes('');
    };
    return (
      <div className="space-y-6">
        <form onSubmit={handleAddEnquiry} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#062849] dark:text-white">
            {slug === '/admissions/apply' ? 'New Application Form' : 'Log Admission Enquiry'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input required value={enqStudent} onChange={(e) => setEnqStudent(e.target.value)} placeholder="Applicant student name" className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
            <input required value={enqParent} onChange={(e) => setEnqParent(e.target.value)} placeholder="Parent / guardian name" className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
            <select value={enqGrade} onChange={(e) => setEnqGrade(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
              {['Nursery', 'Grade 1', 'Grade 4', 'Grade 6', 'Grade 9', 'Grade 11'].map((g) => <option key={g}>{g}</option>)}
            </select>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-[#E85B1C] rounded-lg cursor-pointer">
              Add to Pipeline
            </button>
          </div>
          <input value={enqNotes} onChange={(e) => setEnqNotes(e.target.value)} placeholder="Follow-up note or campus tour preference" className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
        </form>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4">Applicant</th>
                <th className="py-3 px-4">Grade</th>
                <th className="py-3 px-4">Parent</th>
                <th className="py-3 px-4">Follow-Up</th>
                <th className="py-3 px-4">Pipeline Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {enquiries.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="py-3 px-4 font-semibold text-[#062849] dark:text-white">
                    {e.studentName}
                    {e.notes && <p className="text-xs font-normal text-slate-500 dark:text-slate-400 truncate max-w-xs">{e.notes}</p>}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{e.grade}</td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{e.parentName}</td>
                  <td className="py-3 px-4 text-xs font-mono text-slate-500 dark:text-slate-400">{e.followUpDate}</td>
                  <td className="py-3 px-4">
                    <select
                      value={e.stage}
                      onChange={(ev) => updateEnquiryStage(e.id, ev.target.value as Enquiry['stage'])}
                      className="text-xs font-medium border border-slate-200 dark:border-slate-700 rounded px-2.5 py-1 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    >
                      {ENQUIRY_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (['/super/schools', '/super/add-school', '/super/school-profile', '/super/subscriptions', '/super/plans', '/super/domains', '/super/templates', '/super/features', '/super/security'].includes(slug)) {
    const handleAddSchool = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!schName.trim() || !schCity.trim() || !schCode.trim()) return;
      await addSchool({
        name: schName.trim(),
        city: schCity.trim(),
        code: schCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, ''),
        board: schBoard,
        plan: schPlan,
        status: 'trial',
        studentCount: 120,
        teacherCount: 14,
        domain: `${schCode.trim().toLowerCase()}.growmyschool.app`,
      });
      setSchName('');
      setSchCity('');
      setSchCode('');
    };

    return (
      <div className="space-y-6">
        <form onSubmit={handleAddSchool} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
          <label className="sm:col-span-2 block text-xs font-medium text-slate-600 dark:text-slate-400">
            School Name
            <input required value={schName} onChange={(e) => setSchName(e.target.value)} placeholder="e.g. Banyan Grove School" className={INPUT_CLS} />
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            City
            <input required value={schCity} onChange={(e) => setSchCity(e.target.value)} placeholder="Chennai" className={INPUT_CLS} />
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Code
            <input required value={schCode} onChange={(e) => setSchCode(e.target.value)} placeholder="BGS-05" className={`${INPUT_CLS} font-mono`} />
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Plan
            <select value={schPlan} onChange={(e) => setSchPlan(e.target.value as School['plan'])} className={SELECT_CLS}>
              <option>Seed</option>
              <option>Sprout</option>
              <option>Universe</option>
              <option>Enterprise</option>
            </select>
          </label>
          <button type="submit" className="py-2.5 px-4 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer whitespace-nowrap">
            Add Tenant
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {schools.map((s) => (
            <div key={s.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{s.code} · {s.plan} Plan · {s.status}</p>
                  <h3 className="font-display text-xl font-bold text-[#062849] dark:text-white mt-1">{s.name}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{s.city} · {s.board}</p>
                </div>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{s.domain}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                <span>{s.studentCount} students · {s.teacherCount} teachers</span>
                <select
                  value={s.plan}
                  onChange={(e) => updateSchool(s.id, { plan: e.target.value as School['plan'] })}
                  className="border border-slate-200 dark:border-slate-700 rounded px-2 py-1 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option>Seed</option>
                  <option>Sprout</option>
                  <option>Universe</option>
                  <option>Enterprise</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === '/teacher/homework') {
    const generateHomework = async () => {
      if (!hwTopic.trim()) return;
      setHwLoading(true);
      setHwError(null);
      try {
        const res = await fetch('/api/ai/homework', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ grade: 'Grade 8', subject: hwSubject, topic: hwTopic }),
        });
        const data = await res.json();
        if (!res.ok) {
          setHwError(data.error || 'Could not generate homework pack.');
        } else {
          setHwPack(data);
        }
      } catch {
        setHwError('Network error reaching AI backend.');
      } finally {
        setHwLoading(false);
      }
    };

    const homeworkList = records.filter((r) => r.module === 'homework');
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#062849] dark:text-white">Create Homework With Gemini AI</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input value={hwSubject} onChange={(e) => setHwSubject(e.target.value)} placeholder="Subject" className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
            <input value={hwTopic} onChange={(e) => setHwTopic(e.target.value)} placeholder="Lesson topic (e.g. Solar Energy)" className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
          </div>
          <button
            type="button"
            disabled={hwLoading}
            onClick={generateHomework}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer disabled:opacity-50"
          >
            {hwLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Generate Homework Pack
          </button>
          {hwError && (
            <p className="text-xs text-red-700 dark:text-red-300 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {hwError}
            </p>
          )}
          {hwPack && (
            <div className="p-5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl space-y-3">
              <h3 className="font-display text-lg font-semibold text-[#062849] dark:text-white">{hwPack.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">{hwPack.objective}</p>
              <ul className="list-disc list-inside text-sm text-slate-700 dark:text-slate-200 space-y-1">
                {hwPack.instructions.map((ins, i) => <li key={i}>{ins}</li>)}
              </ul>
              <button
                type="button"
                onClick={() =>
                  addRecord({
                    module: 'homework',
                    title: hwPack.title,
                    subtitle: `${hwSubject} · ${hwPack.objective.slice(0, 90)}`,
                    category: hwSubject,
                    status: 'Active',
                    dateLabel: 'Due Next Week',
                  })
                }
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1B8F3A] rounded-lg cursor-pointer"
              >
                Publish to Class Homework
              </button>
            </div>
          )}
        </div>
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
          <h3 className="font-display text-lg font-semibold text-[#062849] dark:text-white">Active Homework</h3>
          {homeworkList.map((hw) => (
            <div key={hw.id} className="p-3.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm">
              <p className="font-semibold text-[#062849] dark:text-white">{hw.title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{hw.subtitle} · {hw.dateLabel}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === '/admin/settings' || slug === '/admin/website-cms') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-2xl space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#062849] dark:text-white">{currentRoute.title}</h2>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
          Public Website Tagline
          <input value={settingTagline} onChange={(e) => setSettingTagline(e.target.value)} className={INPUT_CLS} />
        </label>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
          City
          <input value={settingCity} onChange={(e) => setSettingCity(e.target.value)} className={INPUT_CLS} />
        </label>
        <button
          type="button"
          onClick={() => updateSchool(activeSchool.id, { tagline: settingTagline, city: settingCity })}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer"
        >
          Save Settings
        </button>
      </div>
    );
  }

  const moduleKey = currentRoute.moduleKey || 'notice';
  const moduleRecords = records.filter((r) => r.module === moduleKey);

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recTitle.trim()) return;
    await addRecord({
      module: moduleKey,
      title: recTitle.trim(),
      subtitle: recSub.trim() || `${activeSchool.name} · ${currentRoute.title}`,
      category: currentRoute.group,
      status: 'Active',
      amount: recAmount ? Number(recAmount) : undefined,
      dateLabel: recDate || 'Today',
    });
    setRecTitle('');
    setRecSub('');
    setRecAmount('');
    notify(`Added entry to ${currentRoute.title}.`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#062849] dark:text-white">{currentRoute.title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{currentRoute.summary}</p>
        </div>
        {(slug.includes('receipt') || slug.includes('certificate') || slug.includes('report-card') || slug.includes('payslip')) && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Document
          </button>
        )}
      </div>

      <form onSubmit={handleAddRecord} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <label className="sm:col-span-4 block text-xs font-medium text-slate-600 dark:text-slate-400">
          Title / Entry
          <input required value={recTitle} onChange={(e) => setRecTitle(e.target.value)} placeholder={`Add ${currentRoute.title} record...`} className={INPUT_CLS} />
        </label>
        <label className="sm:col-span-3 block text-xs font-medium text-slate-600 dark:text-slate-400">
          Details
          <input value={recSub} onChange={(e) => setRecSub(e.target.value)} placeholder="Optional note" className={INPUT_CLS} />
        </label>
        <label className="sm:col-span-2 block text-xs font-medium text-slate-600 dark:text-slate-400">
          Amount / Qty
          <input type="number" value={recAmount} onChange={(e) => setRecAmount(e.target.value)} placeholder="Optional" className={`${INPUT_CLS} font-mono`} />
        </label>
        <label className="sm:col-span-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
          Date
          <input value={recDate} onChange={(e) => setRecDate(e.target.value)} className={INPUT_CLS} />
        </label>
        <button type="submit" className="sm:col-span-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer whitespace-nowrap">
          Save Record
        </button>
      </form>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-x-auto">
        {moduleRecords.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No records yet in {currentRoute.title}. Use the form above to add your first entry.
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <tr>
                <th className="py-3 px-5">Entry</th>
                <th className="py-3 px-5">Date / Label</th>
                <th className="py-3 px-5 text-right">Amount / Qty</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {moduleRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="py-3.5 px-5">
                    <p className="font-semibold text-[#062849] dark:text-white">{rec.title}</p>
                    {rec.subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{rec.subtitle}</p>}
                  </td>
                  <td className="py-3.5 px-5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">{rec.dateLabel}</td>
                  <td className="py-3.5 px-5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-200">
                    {typeof rec.amount === 'number' ? rec.amount.toLocaleString() : '—'}
                  </td>
                  <td className="py-3.5 px-5">
                    <select
                      value={rec.status}
                      onChange={(e) => updateRecordStatus(rec.id, e.target.value)}
                      className="text-xs font-medium border border-slate-200 dark:border-slate-700 rounded px-2 py-1 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    >
                      <option value={rec.status}>{rec.status}</option>
                      {['Active', 'Completed', 'Approved', 'Paid', 'Pending', 'Published', 'Closed'].filter((st) => st !== rec.status).map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => deleteRecord(rec.id)}
                      className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                      aria-label={`Delete ${rec.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
