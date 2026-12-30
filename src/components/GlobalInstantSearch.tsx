import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  GraduationCap,
  Users,
  BookOpen,
  FileText,
  ArrowRight,
  Building2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_ROUTES } from '../data/routes';

interface SearchResult {
  id: string;
  type: 'Student' | 'Teacher' | 'Class' | 'Document' | 'School' | 'Page';
  title: string;
  meta: string;
  slug: string;
  schoolId?: string;
}

const TYPE_META: Record<
  SearchResult['type'],
  { icon: React.ComponentType<{ className?: string }>; color: string }
> = {
  Student: { icon: GraduationCap, color: 'text-[#0B3966] dark:text-sky-400' },
  Teacher: { icon: Users, color: 'text-[#1B8F3A] dark:text-emerald-400' },
  Class: { icon: BookOpen, color: 'text-[#D9820B] dark:text-amber-400' },
  Document: { icon: FileText, color: 'text-[#E85B1C] dark:text-orange-400' },
  School: { icon: Building2, color: 'text-slate-600 dark:text-slate-300' },
  Page: { icon: ArrowRight, color: 'text-slate-500 dark:text-slate-400' },
};

export function GlobalInstantSearch() {
  const {
    schools,
    students,
    staff,
    enquiries,
    records,
    navigate,
    setActiveSchoolId,
    activeSchool,
  } = useApp();

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeType, setActiveType] = useState<'All' | SearchResult['type']>('All');
  const [highlightIndex, setHighlightIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const schoolMap = useMemo(() => {
    return schools.reduce<Record<string, string>>((acc, s) => {
      acc[s.id] = s.code;
      return acc;
    }, {});
  }, [schools]);

  const index = useMemo<SearchResult[]>(() => {
    const items: SearchResult[] = [];

    students.forEach((s) => {
      items.push({
        id: `stu-${s.id}`,
        type: 'Student',
        title: s.name,
        meta: `${s.admissionNo} · ${s.grade} ${s.section} · ${schoolMap[s.schoolId] || activeSchool.code} · Fees: ${s.feeStatus}`,
        slug: '/admin/students',
        schoolId: s.schoolId,
      });
    });

    staff.forEach((m) => {
      items.push({
        id: `stf-${m.id}`,
        type: 'Teacher',
        title: m.name,
        meta: `${m.empId} · ${m.roleTitle} · ${m.department}${m.subject ? ` · ${m.subject}` : ''} · ${schoolMap[m.schoolId] || activeSchool.code}`,
        slug: '/admin/teachers',
        schoolId: m.schoolId,
      });
    });

    records.forEach((r) => {
      if (['class', 'section', 'subject', 'session', 'timetable'].includes(r.module)) {
        items.push({
          id: `cls-${r.id}`,
          type: 'Class',
          title: r.title,
          meta: `${r.subtitle || r.category || 'Academic'} · ${schoolMap[r.schoolId] || activeSchool.code}`,
          slug:
            r.module === 'section'
              ? '/admin/sections'
              : r.module === 'subject'
                ? '/admin/subjects'
                : r.module === 'session'
                  ? '/admin/sessions'
                  : '/admin/classes',
          schoolId: r.schoolId,
        });
      } else {
        const dest =
          r.module === 'certificate'
            ? '/admin/certificates'
            : r.module === 'fee'
              ? '/admin/fees'
              : r.module === 'notice'
                ? '/admin/notices'
                : r.module === 'event'
                  ? '/admin/events'
                  : r.module === 'library'
                    ? '/admin/library'
                    : r.module === 'transport'
                      ? '/admin/transport'
                      : r.module === 'inventory'
                        ? '/admin/inventory'
                        : r.module === 'expense'
                          ? '/admin/expenses'
                          : r.module === 'payroll'
                            ? '/admin/payroll'
                            : r.module === 'leave'
                              ? '/admin/leaves'
                              : r.module === 'audit'
                                ? '/super/audit-logs'
                                : r.module === 'ticket'
                                  ? '/super/tickets'
                                  : '/admin/dashboard';
        items.push({
          id: `doc-${r.id}`,
          type: 'Document',
          title: r.title,
          meta: `${r.module.toUpperCase()} · ${r.subtitle || r.status} · ${r.dateLabel || ''} · ${schoolMap[r.schoolId] || activeSchool.code}`,
          slug: dest,
          schoolId: r.schoolId,
        });
      }
    });

    enquiries.forEach((e) => {
      items.push({
        id: `enq-${e.id}`,
        type: 'Document',
        title: `Admission Enquiry — ${e.studentName}`,
        meta: `${e.grade} · Parent: ${e.parentName} · Stage: ${e.stage} · ${schoolMap[e.schoolId] || activeSchool.code}`,
        slug: '/admissions/crm',
        schoolId: e.schoolId,
      });
    });

    schools.forEach((sch) => {
      items.push({
        id: `sch-${sch.id}`,
        type: 'School',
        title: sch.name,
        meta: `${sch.code} · ${sch.city} · ${sch.board} · ${sch.plan} Plan`,
        slug: '/super/schools',
        schoolId: sch.id,
      });
    });

    ALL_ROUTES.forEach((route) => {
      items.push({
        id: `rt-${route.id}`,
        type: 'Page',
        title: route.title,
        meta: `${route.group} · ${route.summary}`,
        slug: route.slug,
      });
    });

    return items;
  }, [activeSchool.code, enquiries, records, schoolMap, schools, staff, students]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = index.filter((item) => {
      if (activeType !== 'All' && item.type !== activeType) return false;
      if (!q) return item.type !== 'Page';
      return (
        item.title.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
      );
    });
    return pool.slice(0, 12);
  }, [activeType, index, query]);

  const handleSelect = (item: SearchResult) => {
    if (item.schoolId && item.schoolId !== activeSchool.id) {
      setActiveSchoolId(item.schoolId);
    }
    navigate(item.slug);
    setOpen(false);
    setQuery('');
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) setOpen(true);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIndex((i) => Math.min(Math.max(results.length - 1, 0), i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[highlightIndex]) {
      e.preventDefault();
      handleSelect(results[highlightIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md hidden md:block">
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setHighlightIndex(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search students, teachers, classes, docs..."
          aria-label="Instant multi-tenant search"
          className="w-full pl-9 pr-8 py-1.5 text-xs bg-slate-100/80 dark:bg-slate-800/90 text-[#062849] dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-[#0B3966] dark:focus:border-sky-400 transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setHighlightIndex(0);
            }}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50">
          <div className="flex items-center gap-1 px-2.5 py-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto bg-slate-50/80 dark:bg-slate-950/60">
            {(['All', 'Student', 'Teacher', 'Class', 'Document', 'School'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveType(tab);
                  setHighlightIndex(0);
                }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  activeType === tab
                    ? 'bg-[#0B3966] dark:bg-sky-500 text-white dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {results.length === 0 ? (
              <div className="py-8 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
                No matching records for “{query}”.
              </div>
            ) : (
              results.map((item, idx) => {
                const Icon = TYPE_META[item.type].icon;
                const active = idx === highlightIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setHighlightIndex(idx)}
                    onClick={() => handleSelect(item)}
                    className={`w-full text-left px-3.5 py-2.5 flex items-start gap-3 transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-100 dark:bg-slate-800'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${TYPE_META[item.type].color}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#062849] dark:text-slate-100 truncate">
                          {item.title}
                        </p>
                        <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 shrink-0">
                          {item.type}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {item.meta}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
          <div className="px-3.5 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">Indexed {index.length} multi-tenant items</span>
            <span className="font-mono">↑↓ · Enter</span>
          </div>
        </div>
      )}
    </div>
  );
}
