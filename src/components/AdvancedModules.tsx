import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Send,
  Printer,
  Bus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AiIntelligenceDashboard } from './AiIntelligenceDashboard';

const QUIZ_QUESTIONS = [
  {
    q: 'Which architectural feature maximizes daylight inside a school reading sanctuary while reducing glare?',
    options: ['North-facing clerestory skylights', 'Blackout acoustic curtains', 'Fully enclosed basements', 'Single fluorescent strips'],
    answer: 0,
  },
  {
    q: 'In multi-school SaaS data modeling, what ensures one school can never read another school’s student records?',
    options: ['Hidden URLs only', 'Tenant-scoped path isolation and verified security rules', 'Client-side CSS hiding', 'Manual spreadsheet exports'],
    answer: 1,
  },
  {
    q: 'Why is attendance tracked as an ongoing percentage across terms?',
    options: ['To decorate report covers', 'To spot early student disengagement and coordinate family support', 'To replace grading', 'To reduce library hours'],
    answer: 1,
  },
];

const BUS_STOPS = [
  { name: 'Indiranagar Metro', eta: '7:22 AM', riders: 11, status: 'Cleared', x: 90, y: 180 },
  { name: 'CMH Road Circle', eta: '7:30 AM', riders: 9, status: 'Cleared', x: 240, y: 130 },
  { name: 'Domlur Flyover', eta: '7:39 AM', riders: 10, status: 'Next Stop', x: 400, y: 165 },
  { name: 'Koramangala BDA', eta: '7:48 AM', riders: 8, status: 'Upcoming', x: 560, y: 120 },
  { name: 'Oakridge Campus Gate 1', eta: '8:05 AM', riders: 38, status: 'Destination', x: 720, y: 155 },
];

export function AdvancedModules() {
  const { currentRoute, activeSchool, activeRole, students, staff, enquiries, records, isDark, addRecord, notify } = useApp();
  const slug = currentRoute.slug;

  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: `Welcome to the ${activeSchool.name} AI School Assistant. Ask about attendance summaries, parent circulars, lesson ideas, admission follow-ups, or academic planning.`,
    },
  ]);

  const [verifyCode, setVerifyCode] = useState('ODA-2026-101');
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');

  const [activeStop, setActiveStop] = useState(2);

  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const [visitorName, setVisitorName] = useState('');
  const [visitorHost, setVisitorHost] = useState('Principal Office');
  const [visitorPurpose, setVisitorPurpose] = useState('Campus Tour');

  const [waAudience, setWaAudience] = useState('All Parents (1,248)');
  const [waTemplate, setWaTemplate] = useState('Dear Parent, reminder that the Annual Maker & Design Festival opens this Saturday at 9:00 AM in the main courtyard.');

  const sendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = chatInput.trim();
    if (!prompt || chatLoading) return;
    setChatInput('');
    setChatError(null);
    setMessages((prev) => [...prev, { role: 'user', text: prompt }]);
    setChatLoading(true);
    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          role: activeRole,
          schoolName: activeSchool.name,
          context: `Students: ${students.length} in active roster (${activeSchool.studentCount} total enrolled), Staff: ${staff.length}, Admission Enquiries: ${enquiries.length}, ERP records: ${records.length}.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setChatError(data.error || 'Could not reach AI assistant.');
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
      }
    } catch {
      setChatError('Network error reaching AI backend.');
    } finally {
      setChatLoading(false);
    }
  };

  if (slug === '/advanced/ai-assistant') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col min-h-[560px]">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#062849] dark:text-white">AI School Assistant</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Powered by server-side Gemini · Active role: {activeRole.replace('_', ' ')}</p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">{activeSchool.code}</span>
        </div>
        <div className="flex-1 p-6 space-y-4 overflow-y-auto max-h-[420px]">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`max-w-2xl p-4 rounded-xl text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'ml-auto bg-[#0B3966] dark:bg-sky-500 text-white dark:text-slate-950'
                  : 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0B1F36] dark:text-slate-100'
              }`}
            >
              {m.text}
            </div>
          ))}
          {chatLoading && (
            <div className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              Thinking...
            </div>
          )}
          {chatError && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{chatError}</span>
            </div>
          )}
        </div>
        <form onSubmit={sendChat} className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-3">
          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask to draft a parent circular, analyze admission leads, or plan a lesson..."
            className="flex-1 px-4 py-2.5 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#0B3966] dark:focus:border-sky-400"
          />
          <button
            type="submit"
            disabled={chatLoading}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    );
  }

  if (slug === '/advanced/ai-intelligence' || slug === '/advanced/ai-performance') {
    return (
      <AiIntelligenceDashboard
        mode={activeRole === 'super_admin' ? 'super_admin' : 'principal'}
      />
    );
  }

  if (['/advanced/student-id', '/advanced/visitor-pass', '/advanced/certificates', '/advanced/qr-verify', '/advanced/visitor-register'].includes(slug)) {
    const activeStudent = students.find((s) => s.id === selectedStudentId) || students[0];
    const verifiedStudent = students.find(
      (s) => s.admissionNo.toLowerCase() === verifyCode.trim().toLowerCase()
    );
    const visitorRecords = records.filter((r) => r.module === 'visitor');

    const handleVisitorSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!visitorName.trim()) return;
      await addRecord({
        module: 'visitor',
        title: visitorName.trim(),
        subtitle: `Host: ${visitorHost} · ${visitorPurpose}`,
        category: 'Guest',
        status: 'Checked In',
        dateLabel: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      setVisitorName('');
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-[#062849] dark:text-white">{currentRoute.title}</h2>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Card
            </button>
          </div>

          {slug === '/advanced/qr-verify' ? (
            <div className="space-y-4">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Enter Admission No. or Certificate Reference
                <input
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                  placeholder="ODA-2026-101"
                  className="mt-1 w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg"
                />
              </label>
              {verifiedStudent ? (
                <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#1B8F3A] dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-[#062849] dark:text-white">Verified Active Student — {verifiedStudent.name}</p>
                    <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                      {verifiedStudent.admissionNo} · {verifiedStudent.grade} {verifiedStudent.section} · House {verifiedStudent.house}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">No active student matched “{verifyCode}”. Try ODA-2026-101.</p>
              )}
            </div>
          ) : (
            <>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Select Student
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.admissionNo}) — {s.grade} {s.section}
                    </option>
                  ))}
                </select>
              </label>

              {activeStudent && (
                <div className="border-2 border-[#0B3966] dark:border-sky-400 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6 bg-slate-50/60 dark:bg-slate-800/60">
                  <div className="space-y-1.5 text-center sm:text-left">
                    <p className="text-xs font-semibold text-[#1B8F3A] dark:text-emerald-400">{activeSchool.name}</p>
                    <h3 className="font-display text-2xl font-bold text-[#062849] dark:text-white">{activeStudent.name}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {activeStudent.grade} · Section {activeStudent.section} · House {activeStudent.house}
                    </p>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400 pt-2">
                      ID: {activeStudent.admissionNo} · Valid 2026–27
                    </p>
                  </div>
                  <div className="p-3 bg-white border border-slate-200 rounded-xl shrink-0">
                    <QRCodeSVG
                      value={`GMS:${activeSchool.code}:${activeStudent.admissionNo}:${activeStudent.name}`}
                      size={112}
                      fgColor="#062849"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <h3 className="font-display text-lg font-semibold text-[#062849] dark:text-white">Register Campus Visitor</h3>
          <form onSubmit={handleVisitorSubmit} className="space-y-3">
            <input required value={visitorName} onChange={(e) => setVisitorName(e.target.value)} placeholder="Visitor full name" className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
            <input value={visitorHost} onChange={(e) => setVisitorHost(e.target.value)} placeholder="Host teacher / office" className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
            <input value={visitorPurpose} onChange={(e) => setVisitorPurpose(e.target.value)} placeholder="Purpose of visit" className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
            <button type="submit" className="w-full py-2.5 text-sm font-semibold text-white bg-[#1B8F3A] rounded-lg cursor-pointer">
              Check In &amp; Log Pass
            </button>
          </form>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Recent Gate Check-Ins</p>
            {visitorRecords.slice(0, 4).map((v) => (
              <div key={v.id} className="text-xs flex justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <div>
                  <p className="font-medium text-[#062849] dark:text-white">{v.title}</p>
                  <p className="text-slate-500 dark:text-slate-400">{v.subtitle}</p>
                </div>
                <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap">{v.dateLabel}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (slug === '/advanced/transport-tracking') {
    const stop = BUS_STOPS[activeStop];
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#062849] dark:text-white">Route 04 — Indiranagar Express</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">Vehicle KA-01-GS-4022 · Driver: Ramesh Gowda · 38 assigned students</p>
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Interactive route simulator (GPS API credentials pending for live telemetry)
            </span>
          </div>

          <svg viewBox="0 0 820 260" className={`w-full h-56 rounded-xl border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-[#F4F7FA] border-slate-200'}`}>
            <path d="M90,180 C160,180 180,130 240,130 C310,130 340,165 400,165 C480,165 490,120 560,120 C640,120 660,155 720,155" fill="none" stroke={isDark ? '#38BDF8' : '#0B3966'} strokeWidth="4" strokeDasharray="8 6" />
            {BUS_STOPS.map((s, idx) => (
              <g key={s.name} onClick={() => setActiveStop(idx)} className="cursor-pointer">
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={idx === activeStop ? 12 : 8}
                  fill={idx < activeStop ? '#1B8F3A' : idx === activeStop ? '#E85B1C' : isDark ? '#0F172A' : '#FFFFFF'}
                  stroke={isDark ? '#38BDF8' : '#0B3966'}
                  strokeWidth="2.5"
                />
                <text x={s.x} y={s.y - 18} textAnchor="middle" fontSize="11" fontWeight="600" fill={isDark ? '#F1F5F9' : '#062849'}>
                  {s.name.split(' ')[0]}
                </text>
                <text x={s.x} y={s.y + 26} textAnchor="middle" fontSize="10" fill={isDark ? '#94A3B8' : '#475569'}>
                  {s.eta}
                </text>
              </g>
            ))}
          </svg>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-3">
              <Bus className="w-5 h-5 text-[#E85B1C]" />
              <div>
                <p className="text-sm font-semibold text-[#062849] dark:text-white">{stop.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">ETA {stop.eta} · {stop.riders} riders · {stop.status}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setActiveStop((s) => Math.max(0, s - 1))} className="px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer">
                Previous Stop
              </button>
              <button type="button" onClick={() => setActiveStop((s) => Math.min(BUS_STOPS.length - 1, s + 1))} className="px-3 py-1.5 text-xs bg-[#0B3966] dark:bg-sky-500 text-white dark:text-slate-950 font-semibold rounded-lg cursor-pointer">
                Advance Bus
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === '/advanced/quizzes' || slug === '/advanced/online-exams') {
    const score = QUIZ_QUESTIONS.reduce(
      (sum, q, i) => sum + (quizAnswers[i] === q.answer ? 1 : 0),
      0
    );
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#062849] dark:text-white">{currentRoute.title}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">Interactive assessment runner with instant scoring.</p>
          </div>
          {quizSubmitted && (
            <p className="font-display text-xl font-bold text-[#1B8F3A] dark:text-emerald-400 tabular-nums">
              Score: {score} / {QUIZ_QUESTIONS.length}
            </p>
          )}
        </div>
        <div className="space-y-6">
          {QUIZ_QUESTIONS.map((item, qIdx) => (
            <div key={qIdx} className="space-y-2.5">
              <p className="text-sm font-semibold text-[#062849] dark:text-white">
                {qIdx + 1}. {item.q}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {item.options.map((opt, optIdx) => {
                  const chosen = quizAnswers[qIdx] === optIdx;
                  const correct = quizSubmitted && optIdx === item.answer;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => !quizSubmitted && setQuizAnswers((p) => ({ ...p, [qIdx]: optIdx }))}
                      className={`text-left px-4 py-2.5 text-sm rounded-lg border transition-colors cursor-pointer ${
                        correct
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-[#1B8F3A] text-[#062849] dark:text-emerald-200 font-semibold'
                          : chosen
                            ? 'bg-[#0B3966] dark:bg-sky-500 text-white dark:text-slate-950 border-[#0B3966] dark:border-sky-500'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-[#0B3966] dark:hover:border-sky-400'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => setQuizSubmitted(true)}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer"
          >
            Submit Answers
          </button>
          <button
            type="button"
            onClick={() => {
              setQuizAnswers({});
              setQuizSubmitted(false);
            }}
            className="px-5 py-2.5 text-sm font-medium border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
          >
            Reset Quiz
          </button>
        </div>
      </div>
    );
  }

  if (slug === '/advanced/whatsapp') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 max-w-3xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#062849] dark:text-white">WhatsApp Communication Centre</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Draft parent broadcasts and log campaigns. External WhatsApp Business API credentials are needed to dispatch live messages.
            </p>
          </div>
          <MessageSquare className="w-6 h-6 text-[#1B8F3A] dark:text-emerald-400 shrink-0" />
        </div>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
          Audience Segment
          <select value={waAudience} onChange={(e) => setWaAudience(e.target.value)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100">
            <option>All Parents (1,248)</option>
            <option>Fee Due Reminders</option>
            <option>Transport Route 04</option>
            <option>Grade 10 &amp; 12 Board Families</option>
          </select>
        </label>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
          Message Template
          <textarea rows={4} value={waTemplate} onChange={(e) => setWaTemplate(e.target.value)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg" />
        </label>
        <button
          type="button"
          onClick={async () => {
            await addRecord({
              module: 'communication',
              title: `WhatsApp Draft — ${waAudience}`,
              subtitle: waTemplate.slice(0, 120),
              category: 'WhatsApp',
              status: 'Queued (Draft)',
              dateLabel: 'Today',
            });
            notify('Draft logged in communication history (API credentials required for live send).', 'info');
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B8F3A] rounded-lg cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          Save Broadcast Draft
        </button>
      </div>
    );
  }

  return null;
}
