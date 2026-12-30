import React, { useState } from 'react';
import { ShieldCheck, LogIn, ArrowLeft, CheckCircle2, Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';
import { ROLE_LABELS, RoleKey } from '../types';

export function AuthPages() {
  const {
    currentRoute,
    navigate,
    user,
    signInWithGoogle,
    signOutUser,
    signInError,
    activeRole,
    setActiveRole,
    activeSchool,
    isDark,
    toggleTheme,
    notify,
  } = useApp();
  const [inputVal, setInputVal] = useState('');
  const [done, setDone] = useState(false);

  const slug = currentRoute.slug;

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 gms-contour-paper flex flex-col transition-colors">
      <header className="px-6 h-16 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <button type="button" onClick={() => navigate('/')} className="cursor-pointer">
          <BrandLogo compact />
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-amber-300 cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#062849] dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-6 shadow-xs">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Page {String(currentRoute.id).padStart(3, '0')} · {currentRoute.group}
            </p>
            <h1 className="font-display text-3xl font-bold text-[#062849] dark:text-white mt-1">
              {currentRoute.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{currentRoute.summary}</p>
          </div>

          {slug === '/login' || slug === '/profile' ? (
            <div className="space-y-5">
              {user ? (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#1B8F3A] dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    Signed in as {user.displayName || user.email}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Email: {user.email} · Active School: {activeSchool.name}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => navigate('/admin/dashboard')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer"
                    >
                      Open Admin ERP
                    </button>
                    <button
                      type="button"
                      onClick={() => signOutUser()}
                      className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-lg cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => signInWithGoogle()}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-4 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg hover:bg-[#062849] dark:hover:bg-sky-400 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  Continue with Google
                </button>
              )}

              {signInError && (
                <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-lg p-3">
                  {signInError}
                </p>
              )}

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  Preview Workspace Role
                  <select
                    value={activeRole}
                    onChange={(e) => setActiveRole(e.target.value as RoleKey)}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    {Object.entries(ROLE_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          ) : ['/privacy', '/terms'].includes(slug) ? (
            <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <div className="flex items-center gap-2 font-semibold text-[#062849] dark:text-white">
                <ShieldCheck className="w-4 h-4 text-[#1B8F3A] dark:text-emerald-400" />
                Multi-Tenant Privacy &amp; Student Data Safety
              </div>
              <p>
                Grow My School enforces strict tenant isolation so each school’s students, staff, enquiries, and records live inside scoped Firestore paths protected by verified authentication and owner/membership rules.
              </p>
              <p>
                Personal email and phone fields are isolated from public profile preferences. Unverified credentials are rejected for protected write operations.
              </p>
            </div>
          ) : ['/404', '/unauthorized', '/maintenance'].includes(slug) ? (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer"
              >
                Return Home
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/dashboard')}
                className="px-5 py-2.5 text-sm font-medium border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-lg cursor-pointer"
              >
                Open ERP Dashboard
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setDone(true);
                notify('Request recorded. For live email/OTP accounts, manage credentials in Firebase Console.', 'info');
              }}
              className="space-y-4"
            >
              <input
                required
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder={
                  slug === '/otp-verify'
                    ? 'Enter 6-digit code'
                    : slug === '/tickets'
                      ? 'Describe your support request'
                      : 'Enter institutional email address'
                }
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer"
              >
                Continue
              </button>
              {done && (
                <p className="text-xs text-[#1B8F3A] dark:text-emerald-400 font-medium">
                  Submitted cleanly. Google Sign-In is ready immediately on the Login page.
                </p>
              )}
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
