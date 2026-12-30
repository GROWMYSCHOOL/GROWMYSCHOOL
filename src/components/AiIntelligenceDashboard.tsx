import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
  AreaChart,
  Area,
  BarChart,
  Bar,
} from 'recharts';
import {
  Sparkles,
  Loader2,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Minus,
  Copy,
  Check,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  BookmarkPlus,
  MessageSquare,
  Users,
  X,
  Building2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ENROLLMENT_SERIES } from '../data/seedData';
import { Student } from '../types';

export type IntelligenceMode = 'principal' | 'super_admin';

type RiskTier = 'Critical' | 'Attendance Risk' | 'Academic Watch' | 'On Track';

interface AnalyzedStudent extends Student {
  attValue: number;
  gpaValue: number;
  riskScore: number;
  riskLevel: RiskTier;
  riskColor: string;
  campusName: string;
}

interface SchoolIntelligenceReport {
  headline: string;
  executiveSummary: string;
  riskIndex: {
    score: number;
    level: string;
    rationale: string;
  };
  performanceTrends: Array<{
    segment: string;
    trend: string;
    insight: string;
    action: string;
  }>;
  attendanceRiskAlerts: Array<{
    studentName: string;
    grade: string;
    riskLevel: string;
    primaryFactor: string;
    intervention: string;
  }>;
  recommendations: Array<{
    title: string;
    impact: string;
    timeframe: string;
    owner: string;
    steps: string[];
  }>;
  parentOutreachDraft: string;
}

interface AiIntelligenceDashboardProps {
  mode: IntelligenceMode;
}

function classifyStudentRisk(
  attendance: number,
  gpa: number,
  attThreshold: number,
  gpaThreshold: number,
  feeStatus: Student['feeStatus']
): { riskScore: number; riskLevel: RiskTier; riskColor: string } {
  const attGap = Math.max(0, attThreshold - attendance);
  const gpaGap = Math.max(0, gpaThreshold - gpa);
  const feePenalty = feeStatus === 'Due' ? 8 : feeStatus === 'Pending' ? 5 : feeStatus === 'Partial' ? 3 : 0;

  const rawScore = Math.round(
    Math.min(100, Math.max(4, attGap * 7.5 + gpaGap * 22 + feePenalty))
  );

  const belowAtt = attendance < attThreshold;
  const belowGpa = gpa < gpaThreshold;

  if (belowAtt && belowGpa) {
    return { riskScore: Math.max(rawScore, 68), riskLevel: 'Critical', riskColor: '#EF4444' };
  }
  if (belowAtt) {
    return { riskScore: Math.max(rawScore, 42), riskLevel: 'Attendance Risk', riskColor: '#0EA5E9' };
  }
  if (belowGpa) {
    return { riskScore: Math.max(rawScore, 36), riskLevel: 'Academic Watch', riskColor: '#F59E0B' };
  }
  return { riskScore: rawScore, riskLevel: 'On Track', riskColor: '#10B981' };
}

function riskTextClass(level: RiskTier): string {
  switch (level) {
    case 'Critical':
      return 'text-red-600 dark:text-red-400';
    case 'Attendance Risk':
      return 'text-sky-600 dark:text-sky-400';
    case 'Academic Watch':
      return 'text-amber-600 dark:text-amber-400';
    default:
      return 'text-emerald-600 dark:text-emerald-400';
  }
}

export function AiIntelligenceDashboard({ mode }: AiIntelligenceDashboardProps) {
  const { activeSchool, schools, students, isDark, addRecord, notify } = useApp();

  const [scopeSchoolId, setScopeSchoolId] = useState<string>(
    mode === 'super_admin' ? 'ALL' : activeSchool.id
  );
  const [attThreshold, setAttThreshold] = useState<number>(93);
  const [gpaThreshold, setGpaThreshold] = useState<number>(8.6);
  const [gradeFilter, setGradeFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortKey, setSortKey] = useState<'risk' | 'attendance' | 'gpa'>('risk');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [focusPrompt, setFocusPrompt] = useState<string>('');

  const [report, setReport] = useState<SchoolIntelligenceReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const [studentAiLoading, setStudentAiLoading] = useState(false);
  const [studentAiReply, setStudentAiReply] = useState<string | null>(null);
  const [studentAiError, setStudentAiError] = useState<string | null>(null);

  const effectiveScopeName = useMemo(() => {
    if (mode === 'super_admin' && scopeSchoolId === 'ALL') {
      return `All Campuses (${schools.length} Schools)`;
    }
    return schools.find((s) => s.id === scopeSchoolId)?.name || activeSchool.name;
  }, [activeSchool.name, mode, scopeSchoolId, schools]);

  // Build analyzed cohort (in network view include active students + realistic cross-campus ratio context)
  const analyzedCohort = useMemo<AnalyzedStudent[]>(() => {
    const schoolMap = new Map(schools.map((s) => [s.id, s.name]));
    return students
      .map((s) => {
        const attValue = Number(s.attendancePct ?? 95);
        const gpaValue = Number(s.gpa ?? 8.8);
        const { riskScore, riskLevel, riskColor } = classifyStudentRisk(
          attValue,
          gpaValue,
          attThreshold,
          gpaThreshold,
          s.feeStatus
        );
        return {
          ...s,
          attValue,
          gpaValue,
          riskScore,
          riskLevel,
          riskColor,
          campusName: schoolMap.get(s.schoolId) || activeSchool.name,
        };
      })
      .filter((s) => {
        if (gradeFilter !== 'All' && s.grade !== gradeFilter) return false;
        const q = searchQuery.trim().toLowerCase();
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.grade.toLowerCase().includes(q) ||
          s.admissionNo.toLowerCase().includes(q) ||
          s.riskLevel.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortKey === 'attendance') return a.attValue - b.attValue;
        if (sortKey === 'gpa') return a.gpaValue - b.gpaValue;
        return b.riskScore - a.riskScore;
      });
  }, [activeSchool.name, attThreshold, gpaThreshold, gradeFilter, schools, searchQuery, sortKey, students]);

  const gradeOptions = useMemo(
    () => Array.from(new Set(students.map((s) => s.grade))),
    [students]
  );

  const summaryMetrics = useMemo(() => {
    const total = analyzedCohort.length;
    if (total === 0) {
      return { avgAtt: 0, avgGpa: 0, flagged: 0, critical: 0, avgRisk: 0, highPerformers: 0 };
    }
    const avgAtt = analyzedCohort.reduce((acc, s) => acc + s.attValue, 0) / total;
    const avgGpa = analyzedCohort.reduce((acc, s) => acc + s.gpaValue, 0) / total;
    const avgRisk = analyzedCohort.reduce((acc, s) => acc + s.riskScore, 0) / total;
    const flagged = analyzedCohort.filter((s) => s.riskLevel !== 'On Track').length;
    const critical = analyzedCohort.filter((s) => s.riskLevel === 'Critical').length;
    const highPerformers = analyzedCohort.filter((s) => s.gpaValue >= 9.0 && s.attValue >= 95).length;
    return { avgAtt, avgGpa, flagged, critical, avgRisk, highPerformers };
  }, [analyzedCohort]);

  const campusComparisonData = useMemo(() => {
    return schools.map((s) => {
      const ratio = s.teacherCount ? Math.round((s.studentCount || 0) / s.teacherCount) : 15;
      return {
        campus: s.code,
        fullName: s.name,
        students: s.studentCount || 0,
        ratio,
      };
    });
  }, [schools]);

  const scatterData = useMemo(
    () =>
      analyzedCohort.map((s) => ({
        ...s,
        z: 90 + s.riskScore * 2.4,
      })),
    [analyzedCohort]
  );

  const selectedStudent = useMemo(
    () => analyzedCohort.find((s) => s.id === selectedStudentId) || null,
    [analyzedCohort, selectedStudentId]
  );

  const gridStroke = isDark ? '#1E293B' : '#E2E8F0';
  const tickColor = isDark ? '#94A3B8' : '#475569';
  const tooltipStyle = isDark
    ? { backgroundColor: '#0F172A', border: '1px solid #334155', color: '#F1F5F9', borderRadius: 10, fontSize: 12 }
    : { backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', color: '#0B1F36', borderRadius: 10, fontSize: 12 };

  const runGeminiAnalysis = async () => {
    setReportLoading(true);
    setReportError(null);
    try {
      const res = await fetch('/api/ai/school-intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope: mode,
          schoolName: effectiveScopeName,
          focusPrompt: focusPrompt.trim(),
          attendanceThreshold: attThreshold,
          gpaThreshold,
          students: analyzedCohort.map((s) => ({
            name: s.name,
            grade: s.grade,
            section: s.section,
            attendancePct: s.attValue,
            gpa: s.gpaValue,
            feeStatus: s.feeStatus,
            riskLevel: s.riskLevel,
          })),
          schools: mode === 'super_admin' ? schools : [activeSchool],
          trends: ENROLLMENT_SERIES,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReportError(data.error || 'Could not generate AI intelligence briefing.');
      } else {
        setReport(data as SchoolIntelligenceReport);
        notify('Gemini AI intelligence briefing ready.', 'success');
      }
    } catch {
      setReportError('Network error reaching Gemini AI intelligence backend.');
    } finally {
      setReportLoading(false);
    }
  };

  const runStudentDeepDive = async (student: AnalyzedStudent) => {
    setStudentAiLoading(true);
    setStudentAiError(null);
    setStudentAiReply(null);
    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: mode === 'super_admin' ? 'super_admin' : 'principal',
          schoolName: activeSchool.name,
          context: `Student: ${student.name}, Grade: ${student.grade} ${student.section}, Attendance: ${student.attValue}% (risk threshold ${attThreshold}%), GPA: ${student.gpaValue.toFixed(1)} (watch threshold ${gpaThreshold.toFixed(1)}), Fee status: ${student.feeStatus}, Risk tier: ${student.riskLevel} (score ${student.riskScore}/100). Cohort average attendance: ${summaryMetrics.avgAtt.toFixed(1)}%, cohort average GPA: ${summaryMetrics.avgGpa.toFixed(2)}.`,
          message: `Give a concise 3-part support plan for ${student.name}: (1) key strength or risk signal, (2) 2 concrete educator actions this week, (3) one empathetic opening sentence for a parent call.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStudentAiError(data.error || 'Unable to generate student plan.');
      } else {
        setStudentAiReply(data.reply);
      }
    } catch {
      setStudentAiError('Network error reaching Gemini AI backend.');
    } finally {
      setStudentAiLoading(false);
    }
  };

  const handleSaveBriefing = async () => {
    if (!report) return;
    await addRecord({
      module: 'audit',
      title: `AI Intelligence Brief — ${effectiveScopeName}`,
      subtitle: `${report.headline} · Risk Index ${report.riskIndex.score}/100 (${report.riskIndex.level})`,
      category: 'AI Intelligence',
      status: 'Saved',
      dateLabel: new Date().toLocaleDateString(),
    });
    notify('Briefing saved to school intelligence archive.', 'success');
  };

  const handleLogFollowUp = async (student: AnalyzedStudent) => {
    await addRecord({
      module: 'communication',
      title: `Attendance & Academic Check-in — ${student.name}`,
      subtitle: `${student.grade} ${student.section} · ${student.attValue}% attendance · GPA ${student.gpaValue.toFixed(1)} (${student.riskLevel})`,
      category: 'Risk Follow-up',
      status: 'Scheduled',
      dateLabel: 'Next School Day',
    });
    notify(`Logged follow-up task for ${student.name}.`, 'success');
  };

  const copyOutreachDraft = async () => {
    if (!report?.parentOutreachDraft) return;
    try {
      await navigator.clipboard.writeText(report.parentOutreachDraft);
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 2000);
      notify('Parent outreach draft copied.', 'info');
    } catch {
      notify('Select and copy the draft text manually.', 'info');
    }
  };

  const riskScoreColor =
    (report?.riskIndex.score ?? Math.round(summaryMetrics.avgRisk)) >= 60
      ? 'text-red-500 dark:text-red-400'
      : (report?.riskIndex.score ?? Math.round(summaryMetrics.avgRisk)) >= 35
        ? 'text-amber-500 dark:text-amber-400'
        : 'text-emerald-600 dark:text-emerald-400';

  return (
    <div className="space-y-6">
      {/* Control Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 transition-colors">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-sky-700 dark:text-sky-400">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>
                {mode === 'super_admin'
                  ? 'Super Admin Network Intelligence · Powered by Gemini AI'
                  : 'Principal Academic & Attendance Intelligence · Powered by Gemini AI'}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#062849] dark:text-white mt-1">
              AI School Intelligence
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              Tune risk thresholds live to inspect student performance trends, flag attendance risks, and synthesize action plans with Gemini AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {mode === 'super_admin' && (
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setScopeSchoolId('ALL')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    scopeSchoolId === 'ALL'
                      ? 'bg-[#0B3966] dark:bg-sky-500 text-white dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  All Campuses
                </button>
                <select
                  aria-label="Filter campus"
                  value={scopeSchoolId === 'ALL' ? '' : scopeSchoolId}
                  onChange={(e) => setScopeSchoolId(e.target.value || 'ALL')}
                  className="bg-transparent text-xs font-medium text-[#062849] dark:text-slate-100 px-2 py-1 focus:outline-none cursor-pointer"
                >
                  <option value="" className="bg-white dark:bg-slate-900">Select Campus…</option>
                  {schools.map((s) => (
                    <option key={s.id} value={s.id} className="bg-white dark:bg-slate-900">
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={runGeminiAnalysis}
              disabled={reportLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3966] hover:bg-[#062849] dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950 rounded-lg disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {reportLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {reportLoading ? 'Analyzing with Gemini...' : 'Analyze with Gemini AI'}
            </button>
          </div>
        </div>

        {/* Interactive Threshold Sliders & Prompt Bar */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="att-threshold" className="font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                Attendance Risk Below
              </label>
              <span className="font-mono font-semibold text-[#062849] dark:text-white tabular-nums">{attThreshold}%</span>
            </div>
            <input
              id="att-threshold"
              type="range"
              min={85}
              max={97}
              step={0.5}
              value={attThreshold}
              onChange={(e) => setAttThreshold(Number(e.target.value))}
              className="w-full accent-sky-500 cursor-pointer"
            />
          </div>

          <div className="lg:col-span-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="gpa-threshold" className="font-medium text-slate-600 dark:text-slate-300">
                Academic Watch Below GPA
              </label>
              <span className="font-mono font-semibold text-[#062849] dark:text-white tabular-nums">{gpaThreshold.toFixed(1)}</span>
            </div>
            <input
              id="gpa-threshold"
              type="range"
              min={6.5}
              max={9.4}
              step={0.1}
              value={gpaThreshold}
              onChange={(e) => setGpaThreshold(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Grade Cohort
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="All">All Grades ({students.length})</option>
                {gradeOptions.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="lg:col-span-4">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Optional Gemini Focus Question
              <input
                value={focusPrompt}
                onChange={(e) => setFocusPrompt(e.target.value)}
                placeholder="e.g. Prioritize senior board attendance drops"
                className="mt-1 w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0B3966] dark:focus:border-sky-400"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Reactive KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Cohort Attendance Avg</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#062849] dark:text-white tabular-nums mt-1.5">
            {summaryMetrics.avgAtt.toFixed(1)}%
          </p>
          <p className={`text-xs mt-1 tabular-nums ${summaryMetrics.avgAtt >= attThreshold ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
            {summaryMetrics.avgAtt >= attThreshold
              ? `+${(summaryMetrics.avgAtt - attThreshold).toFixed(1)}% above threshold`
              : `${(summaryMetrics.avgAtt - attThreshold).toFixed(1)}% below threshold`}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Cohort GPA Avg</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#062849] dark:text-white tabular-nums mt-1.5">
            {summaryMetrics.avgGpa.toFixed(2)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {summaryMetrics.highPerformers} high performers (9.0+ / 95%+)
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Flagged Students</p>
          <p className={`font-display text-2xl sm:text-3xl font-bold tabular-nums mt-1.5 ${summaryMetrics.flagged > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
            {summaryMetrics.flagged}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            of {analyzedCohort.length} learners at current thresholds
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Critical Overlap</p>
          <p className={`font-display text-2xl sm:text-3xl font-bold tabular-nums mt-1.5 ${summaryMetrics.critical > 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
            {summaryMetrics.critical}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Below both attendance &amp; GPA targets
          </p>
        </div>
      </div>

      {/* Interactive Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scatter Quadrant Risk Matrix */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#062849] dark:text-white">
                Attendance vs. Performance Risk Matrix
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any student dot to inspect risk drivers and draft an educator action plan.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> On Track</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Attendance</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Academic</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Critical</span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 12, right: 18, bottom: 8, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis
                  type="number"
                  dataKey="attValue"
                  name="Attendance"
                  domain={[85, 100]}
                  unit="%"
                  tick={{ fontSize: 12, fill: tickColor }}
                />
                <YAxis
                  type="number"
                  dataKey="gpaValue"
                  name="GPA"
                  domain={[7.5, 10]}
                  tick={{ fontSize: 12, fill: tickColor }}
                />
                <ZAxis type="number" dataKey="z" range={[110, 320]} />
                <ReferenceLine
                  x={attThreshold}
                  stroke="#0EA5E9"
                  strokeDasharray="5 5"
                  label={{ value: `${attThreshold}%`, position: 'top', fill: isDark ? '#38BDF8' : '#0284C7', fontSize: 11 }}
                />
                <ReferenceLine
                  y={gpaThreshold}
                  stroke="#F59E0B"
                  strokeDasharray="5 5"
                  label={{ value: `GPA ${gpaThreshold.toFixed(1)}`, position: 'right', fill: isDark ? '#FBBF24' : '#D97706', fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3', stroke: gridStroke }}
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown, name: unknown) => {
                    const num = Number(value);
                    if (name === 'Attendance') return [`${num.toFixed(1)}%`, 'Attendance'];
                    if (name === 'GPA') return [num.toFixed(1), 'GPA'];
                    return [String(value), String(name)];
                  }}
                />
                <Scatter
                  name="Students"
                  data={scatterData}
                  onClick={(entry: unknown) => {
                    const rec = entry as AnalyzedStudent | undefined;
                    if (rec?.id) {
                      setSelectedStudentId(rec.id);
                      setStudentAiReply(null);
                      setStudentAiError(null);
                    }
                  }}
                  className="cursor-pointer"
                >
                  {scatterData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={entry.riskColor}
                      stroke={entry.id === selectedStudentId ? (isDark ? '#FFFFFF' : '#062849') : 'transparent'}
                      strokeWidth={entry.id === selectedStudentId ? 3 : 0}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Trend or Cross-Campus Comparison Chart */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#062849] dark:text-white">
              {mode === 'super_admin' && scopeSchoolId === 'ALL'
                ? 'Campus Scale & Student-Teacher Ratio'
                : 'Six-Month Attendance Trend'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mode === 'super_admin' && scopeSchoolId === 'ALL'
                ? 'Spot staffing load imbalances across onboarded school tenants.'
                : 'Monthly attendance trajectory relative to your active risk threshold.'}
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {mode === 'super_admin' && scopeSchoolId === 'ALL' ? (
                <BarChart data={campusComparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="campus" tick={{ fontSize: 12, fill: tickColor }} />
                  <YAxis tick={{ fontSize: 12, fill: tickColor }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="ratio" name="Students per Teacher" fill={isDark ? '#38BDF8' : '#0B3966'} radius={[6, 6, 0, 0]} />
                </BarChart>
              ) : (
                <AreaChart data={ENROLLMENT_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: tickColor }} />
                  <YAxis domain={[90, 100]} unit="%" tick={{ fontSize: 12, fill: tickColor }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <ReferenceLine y={attThreshold} stroke="#EF4444" strokeDasharray="4 4" />
                  <Area
                    type="monotone"
                    dataKey="attendance"
                    name="Attendance %"
                    stroke={isDark ? '#38BDF8' : '#0B3966'}
                    fill={isDark ? '#38BDF8' : '#0B3966'}
                    fillOpacity={isDark ? 0.2 : 0.12}
                    strokeWidth={2.5}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Gemini Error Banner */}
      {reportError && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300 flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{reportError}</span>
        </div>
      )}

      {/* Gemini AI Executive Intelligence Briefing */}
      {report ? (
        <div className="space-y-5">
          <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 text-white rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-sky-400">
                  Gemini AI Briefing · {effectiveScopeName}
                </p>
                <button
                  type="button"
                  onClick={handleSaveBriefing}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  Save Snapshot
                </button>
              </div>
              <h3 className="font-display text-2xl font-bold leading-snug">{report.headline}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{report.executiveSummary}</p>
            </div>

            <div className="lg:col-span-4 lg:border-l border-slate-800 lg:pl-6 space-y-2">
              <p className="text-xs font-medium text-slate-400">Overall Risk Index</p>
              <div className="flex items-baseline gap-2.5">
                <span className={`font-display text-4xl font-bold tabular-nums ${riskScoreColor}`}>
                  {report.riskIndex.score}
                </span>
                <span className="text-xs text-slate-400 font-mono">/ 100 · {report.riskIndex.level}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, Math.max(4, report.riskIndex.score))}%`,
                    backgroundColor:
                      report.riskIndex.score >= 60 ? '#EF4444' : report.riskIndex.score >= 35 ? '#F59E0B' : '#10B981',
                  }}
                />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{report.riskIndex.rationale}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Performance Trends */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <h4 className="font-display text-lg font-semibold text-[#062849] dark:text-white">
                Performance Trend Signals
              </h4>
              <div className="space-y-3">
                {report.performanceTrends.map((item, idx) => {
                  const isDown = item.trend.toLowerCase().includes('down') || item.trend.toLowerCase().includes('declin');
                  const isUp = item.trend.toLowerCase().includes('up') || item.trend.toLowerCase().includes('improv') || item.trend.toLowerCase().includes('rising');
                  return (
                    <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700/60 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#062849] dark:text-white">{item.segment}</span>
                        <span className={`inline-flex items-center gap-1 text-xs font-medium ${isUp ? 'text-emerald-600 dark:text-emerald-400' : isDown ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`}>
                          {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : isDown ? <TrendingDown className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                          {item.trend}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.insight}</p>
                      <p className="text-xs font-medium text-[#0B3966] dark:text-sky-400">Next step: {item.action}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Attendance Risk Alerts */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <h4 className="font-display text-lg font-semibold text-[#062849] dark:text-white">
                Priority Attendance Risk Alerts
              </h4>
              <div className="space-y-3">
                {report.attendanceRiskAlerts.map((alert, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700/60 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#062849] dark:text-white">
                        {alert.studentName} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">· {alert.grade}</span>
                      </span>
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold ${alert.riskLevel.toLowerCase().includes('crit') || alert.riskLevel.toLowerCase().includes('high') ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {alert.riskLevel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{alert.primaryFactor}</p>
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Intervention: {alert.intervention}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recommendations + Parent Draft */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <h4 className="font-display text-lg font-semibold text-[#062849] dark:text-white">
                Action Roadmap
              </h4>
              <div className="space-y-4">
                {report.recommendations.map((rec, idx) => (
                  <div key={idx} className="pb-4 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h5 className="text-sm font-semibold text-[#062849] dark:text-white">{rec.title}</h5>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {rec.impact} impact · {rec.timeframe} · {rec.owner}
                      </span>
                    </div>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {rec.steps.map((step, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-lg font-semibold text-[#062849] dark:text-white flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-sky-500" />
                    Parent Outreach Draft
                  </h4>
                  <button
                    type="button"
                    onClick={copyOutreachDraft}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0B3966] dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    {copiedDraft ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedDraft ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
                  {report.parentOutreachDraft}
                </p>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Review and personalize names/dates before dispatching via parent communication or WhatsApp.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 dark:bg-slate-900/60 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#062849] dark:text-white">
                Ready to run a live Gemini AI synthesis
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Your current sliders flag <strong className="tabular-nums">{summaryMetrics.flagged}</strong> learner{summaryMetrics.flagged === 1 ? '' : 's'} ({summaryMetrics.critical} critical). Click “Analyze with Gemini AI” for prioritized interventions and a parent outreach draft.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={runGeminiAnalysis}
            disabled={reportLoading}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            Run Synthesis
          </button>
        </div>
      )}

      {/* Student Risk Triage Table + Diagnostic Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className={`${selectedStudent ? 'xl:col-span-8' : 'xl:col-span-12'} bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden`}>
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0B3966] dark:text-sky-400" />
              <h3 className="font-display text-lg font-semibold text-[#062849] dark:text-white">
                Student Risk Triage ({analyzedCohort.length})
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter student or risk…"
                  className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#0B3966] dark:focus:border-sky-400"
                />
              </div>
              <button
                type="button"
                onClick={() => setSortKey((k) => (k === 'risk' ? 'attendance' : k === 'attendance' ? 'gpa' : 'risk'))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                Sort: {sortKey === 'risk' ? 'Risk Score' : sortKey === 'attendance' ? 'Lowest Attendance' : 'Lowest GPA'}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-semibold">Student</th>
                  <th className="py-3 px-4 font-semibold">Cohort</th>
                  <th className="py-3 px-4 text-right font-semibold">Attendance</th>
                  <th className="py-3 px-4 text-right font-semibold">GPA</th>
                  <th className="py-3 px-4 font-semibold">Risk Score</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {analyzedCohort.map((s) => {
                  const isActive = s.id === selectedStudentId;
                  return (
                    <tr
                      key={s.id}
                      onClick={() => {
                        setSelectedStudentId(s.id);
                        setStudentAiReply(null);
                        setStudentAiError(null);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-sky-50/70 dark:bg-sky-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#062849] dark:text-white">{s.name}</p>
                        <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{s.admissionNo}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 text-xs">
                        {s.grade} {s.section}
                      </td>
                      <td className={`py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold ${s.attValue < attThreshold ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-200'}`}>
                        {s.attValue.toFixed(1)}%
                      </td>
                      <td className={`py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold ${s.gpaValue < gpaThreshold ? 'text-amber-600 dark:text-amber-400' : 'text-slate-700 dark:text-slate-200'}`}>
                        {s.gpaValue.toFixed(1)}
                      </td>
                      <td className="py-3 px-4 w-32">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${s.riskScore}%`, backgroundColor: s.riskColor }}
                            />
                          </div>
                          <span className="font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300 w-6 text-right">
                            {s.riskScore}
                          </span>
                        </div>
                      </td>
                      <td className={`py-3 px-4 text-xs font-semibold ${riskTextClass(s.riskLevel)}`}>
                        {s.riskLevel}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedStudentId(s.id);
                            setStudentAiReply(null);
                            setStudentAiError(null);
                          }}
                          className="text-xs font-semibold text-[#0B3966] dark:text-sky-400 hover:underline cursor-pointer"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {analyzedCohort.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                      No students match the current grade or search filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Student Diagnostic Side Panel */}
        {selectedStudent && (
          <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className={`text-xs font-semibold ${riskTextClass(selectedStudent.riskLevel)}`}>
                  {selectedStudent.riskLevel} · Risk {selectedStudent.riskScore}/100
                </p>
                <h4 className="font-display text-xl font-bold text-[#062849] dark:text-white mt-0.5">
                  {selectedStudent.name}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedStudent.grade} {selectedStudent.section} · {selectedStudent.campusName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudentId(null)}
                aria-label="Close student panel"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Attendance</p>
                <p className="font-mono text-sm font-bold text-[#062849] dark:text-white tabular-nums mt-0.5">
                  {selectedStudent.attValue.toFixed(1)}%
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">GPA</p>
                <p className="font-mono text-sm font-bold text-[#062849] dark:text-white tabular-nums mt-0.5">
                  {selectedStudent.gpaValue.toFixed(1)}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Fees</p>
                <p className="text-xs font-semibold text-[#062849] dark:text-white mt-1">
                  {selectedStudent.feeStatus}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => runStudentDeepDive(selectedStudent)}
                disabled={studentAiLoading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer disabled:opacity-50"
              >
                {studentAiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                {studentAiLoading ? 'Drafting Support Plan...' : 'Generate Student Support Plan'}
              </button>
              <button
                type="button"
                onClick={() => handleLogFollowUp(selectedStudent)}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 text-xs font-medium border border-slate-300 dark:border-slate-700 text-[#062849] dark:text-slate-100 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5" />
                Log Parent Follow-Up Task
              </button>
            </div>

            {studentAiError && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
                {studentAiError}
              </div>
            )}

            {studentAiReply && (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                {studentAiReply}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
