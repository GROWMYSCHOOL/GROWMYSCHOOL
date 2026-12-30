import React, { useMemo, useState } from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { ALL_ROUTES } from '../data/routes';
import { SECTION_LABELS, SectionKey } from '../types';
import { useApp } from '../context/AppContext';

const ALL_SECTIONS: SectionKey[] = [
  'public',
  'admissions',
  'admin',
  'teacher',
  'student',
  'parent',
  'super_admin',
  'advanced',
  'auth',
];

export function RouteFinderModal() {
  const { routeFinderOpen, setRouteFinderOpen, navigate, currentPath } = useApp();
  const [query, setQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState<SectionKey | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_ROUTES.filter((r) => {
      if (selectedSection !== 'all' && r.section !== selectedSection) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.slug.toLowerCase().includes(q) ||
        r.group.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        String(r.id) === q
      );
    });
  }, [query, selectedSection]);

  if (!routeFinderOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#062849]/50 dark:bg-black/75 backdrop-blur-xs p-4 pt-12 sm:pt-16"
      role="dialog"
      aria-modal="true"
      aria-label="Browse all 203 Grow My School pages"
      onClick={() => setRouteFinderOpen(false)}
    >
      <div
        className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all 203 pages (e.g. Admission, Timetable, AI, Fees, 125)..."
            className="flex-1 text-sm bg-transparent text-[#0B1F36] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
          />
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
            {filtered.length} pages
          </span>
          <button
            type="button"
            onClick={() => setRouteFinderOpen(false)}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Close directory"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 px-5 py-3 border-b border-slate-200 dark:border-slate-800 overflow-x-auto bg-slate-50/70 dark:bg-slate-950/60">
          <button
            type="button"
            onClick={() => setSelectedSection('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              selectedSection === 'all'
                ? 'bg-[#0B3966] dark:bg-sky-500 text-white dark:text-slate-950'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            All (203)
          </button>
          {ALL_SECTIONS.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSelectedSection(sec)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedSection === sec
                  ? 'bg-[#0B3966] dark:bg-sky-500 text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {SECTION_LABELS[sec]}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {filtered.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching pages for “{query}”. Try another module name or route number.
            </div>
          ) : (
            filtered.map((route) => {
              const isCurrent = route.slug === currentPath;
              return (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => {
                    navigate(route.slug);
                    setRouteFinderOpen(false);
                  }}
                  className={`w-full text-left px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors cursor-pointer ${
                    isCurrent ? 'bg-[#0B3966]/5 dark:bg-sky-500/15' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">
                        {String(route.id).padStart(3, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{SECTION_LABELS[route.section]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{route.group}</span>
                    </div>
                    <p className="text-sm font-semibold text-[#062849] dark:text-slate-100 mt-0.5 truncate">
                      {route.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {route.summary}
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
