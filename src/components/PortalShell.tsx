import React, { useMemo, useState } from 'react';
import {
  Search,
  Home,
  CloudUpload,
  LogIn,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROUTES_BY_SECTION } from '../data/routes';
import { ROLE_LABELS, RoleKey, SECTION_LABELS, SectionKey } from '../types';
import { BrandLogo } from './BrandLogo';
import { GlobalInstantSearch } from './GlobalInstantSearch';

const SECTION_SWITCH_TABS: Array<{ key: SectionKey; label: string; defaultSlug: string }> = [
  { key: 'admissions', label: 'Admissions', defaultSlug: '/admissions/crm' },
  { key: 'admin', label: 'Admin ERP', defaultSlug: '/admin/dashboard' },
  { key: 'teacher', label: 'Teacher', defaultSlug: '/teacher/dashboard' },
  { key: 'student', label: 'Student', defaultSlug: '/student/dashboard' },
  { key: 'parent', label: 'Parent', defaultSlug: '/parent/dashboard' },
  { key: 'super_admin', label: 'Super Admin', defaultSlug: '/super/dashboard' },
  { key: 'advanced', label: 'AI & Advanced', defaultSlug: '/advanced/ai-intelligence' },
];

export function PortalShell({ children }: { children: React.ReactNode }) {
  const {
    currentRoute,
    navigate,
    setRouteFinderOpen,
    schools,
    activeSchoolId,
    setActiveSchoolId,
    activeRole,
    setActiveRole,
    user,
    isLiveCloud,
    isSyncing,
    isDark,
    toggleTheme,
    signInWithGoogle,
    signOutUser,
    syncDemoToFirestore,
  } = useApp();

  const [sidebarFilter, setSidebarFilter] = useState('');
  const [mobileDrawer, setMobileDrawer] = useState(false);

  const sectionRoutes = ROUTES_BY_SECTION[currentRoute.section] || [];

  const groupedRoutes = useMemo(() => {
    const q = sidebarFilter.trim().toLowerCase();
    const filtered = q
      ? sectionRoutes.filter(
          (r) => r.title.toLowerCase().includes(q) || r.group.toLowerCase().includes(q)
        )
      : sectionRoutes;
    return filtered.reduce<Record<string, typeof sectionRoutes>>((acc, r) => {
      acc[r.group] = acc[r.group] || [];
      acc[r.group].push(r);
      return acc;
    }, {});
  }, [sectionRoutes, sidebarFilter]);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-colors">
      <div className="px-4 h-16 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button type="button" onClick={() => navigate('/')} className="cursor-pointer">
          <BrandLogo compact />
        </button>
        <button
          type="button"
          onClick={() => setMobileDrawer(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 border-b border-slate-100 dark:border-slate-800 space-y-2 shrink-0">
        <label className="block">
          <span className="sr-only">Active school tenant</span>
          <select
            value={activeSchoolId}
            onChange={(e) => setActiveSchoolId(e.target.value)}
            className="w-full px-2.5 py-2 text-xs font-medium text-[#062849] dark:text-slate-100 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-[#0B3966] dark:focus:border-sky-400"
          >
            {schools.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.code})
              </option>
            ))}
          </select>
        </label>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            value={sidebarFilter}
            onChange={(e) => setSidebarFilter(e.target.value)}
            placeholder={`Filter ${SECTION_LABELS[currentRoute.section]}...`}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-950 text-[#062849] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-[#0B3966] dark:focus:border-sky-400"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {Object.entries(groupedRoutes).map(([group, routes]) => (
          <div key={group}>
            <p className="px-2.5 mb-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              {group}
            </p>
            <div className="space-y-0.5">
              {routes.map((route) => {
                const active = route.slug === currentRoute.slug;
                return (
                  <button
                    key={route.id}
                    type="button"
                    onClick={() => {
                      navigate(route.slug);
                      setMobileDrawer(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-[#0B3966] dark:bg-sky-500 text-white dark:text-slate-950 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#062849] dark:hover:text-white'
                    }`}
                  >
                    <span className="truncate">{route.title}</span>
                    <span
                      className={`font-mono text-[10px] tabular-nums shrink-0 ${
                        active ? 'text-blue-200 dark:text-slate-900' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {route.id}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            {isLiveCloud ? 'Cloud Firestore synced' : 'Demo preview mode'}
          </span>
          {user && !isLiveCloud && (
            <button
              type="button"
              disabled={isSyncing}
              onClick={() => syncDemoToFirestore()}
              className="inline-flex items-center gap-1 text-[#0B3966] dark:text-sky-400 font-semibold hover:underline cursor-pointer disabled:opacity-50"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              {isSyncing ? 'Syncing' : 'Sync'}
            </button>
          )}
        </div>
        {user ? (
          <button
            type="button"
            onClick={() => signOutUser()}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-[#062849] dark:text-slate-100 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out ({user.displayName?.split(' ')[0] || 'Account'})
          </button>
        ) : (
          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-semibold bg-[#0B3966] dark:bg-sky-500 text-white dark:text-slate-950 rounded-lg hover:bg-[#062849] dark:hover:bg-sky-400 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign in with Google
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-slate-950 text-[#0B1F36] dark:text-slate-100 transition-colors">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileDrawer && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-[#062849]/50 dark:bg-black/70"
          onClick={() => setMobileDrawer(false)}
        >
          <div className="w-[280px] max-w-[85vw] h-full" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 transition-colors">
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setMobileDrawer(true)}
              className="lg:hidden p-2 rounded-lg text-[#062849] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="hover:text-[#062849] dark:hover:text-white cursor-pointer shrink-0"
                >
                  Home
                </button>
                <span aria-hidden="true">/</span>
                <span className="truncate">{SECTION_LABELS[currentRoute.section]}</span>
                <span aria-hidden="true">/</span>
                <span className="font-mono tabular-nums shrink-0">
                  #{String(currentRoute.id).padStart(3, '0')}
                </span>
              </div>
              <p className="font-display font-bold text-[#062849] dark:text-white text-base leading-tight truncate max-w-[200px] xl:max-w-[260px]">
                {currentRoute.title}
              </p>
            </div>
          </div>

          {/* Instant Multi-Tenant Keyword Search Bar */}
          <div className="flex-1 flex justify-center px-2">
            <GlobalInstantSearch />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Preview role"
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as RoleKey)}
              className="hidden xl:block px-2.5 py-1.5 text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-[#062849] dark:text-slate-100"
            >
              {Object.entries(ROLE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  Role: {label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-amber-300 hover:border-[#0B3966] dark:hover:border-sky-400 transition-colors cursor-pointer shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setRouteFinderOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-200 hover:border-[#0B3966] dark:hover:border-sky-400 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">All 203</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 border border-transparent dark:border-slate-700 rounded-lg text-[#062849] dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Site</span>
            </button>
          </div>
        </header>

        {/* Clean portal switch bar below header */}
        <div className="bg-white dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 py-2 flex items-center gap-1 overflow-x-auto transition-colors">
          {SECTION_SWITCH_TABS.map((tab) => {
            const active = currentRoute.section === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => navigate(tab.defaultSlug)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0B3966]/10 dark:bg-sky-500/20 text-[#0B3966] dark:text-sky-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#062849] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
