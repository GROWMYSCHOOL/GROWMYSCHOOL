import React, { useState } from 'react';
import { Menu, X, Compass, Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

const PRIMARY_NAV = [
  { label: 'Academics', slug: '/academics' },
  { label: 'Campus', slug: '/campus-map' },
  { label: 'Admissions', slug: '/admission' },
  { label: 'Stories', slug: '/annual-magazine' },
  { label: 'Directory', slug: '__FINDER__' },
];

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { navigate, currentPath, setRouteFinderOpen, activeSchool, isDark, toggleTheme } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (slug: string) => {
    setMobileOpen(false);
    if (slug === '__FINDER__') {
      setRouteFinderOpen(true);
    } else {
      navigate(slug);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 text-[#0B1F36] dark:text-slate-100 transition-colors">
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-[#0B3966]/10 dark:border-slate-800 transition-colors">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0B3966] dark:focus-visible:outline-sky-400 rounded-md"
          >
            <BrandLogo compact />
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            {PRIMARY_NAV.map((item) => {
              const active = item.slug === currentPath;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNav(item.slug)}
                  className={`whitespace-nowrap shrink-0 cursor-pointer pb-0.5 transition-colors border-b-2 ${
                    active
                      ? 'text-[#062849] dark:text-white border-[#0B3966] dark:border-sky-400'
                      : 'border-transparent hover:text-[#062849] dark:hover:text-white hover:border-[#0B3966]/40 dark:hover:border-sky-400/50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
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
              onClick={() => navigate('/admin/dashboard')}
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg hover:bg-[#062849] dark:hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Workspace
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg text-[#062849] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-5 py-4 space-y-2">
            {PRIMARY_NAV.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.slug)}
                className="block w-full text-left py-2.5 text-sm font-medium text-[#062849] dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 last:border-0 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('/admin/dashboard');
              }}
              className="w-full mt-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-500 dark:text-slate-950 rounded-lg cursor-pointer"
            >
              Open Workspace
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#06203A] dark:bg-slate-900 text-slate-200 mt-20 border-t border-transparent dark:border-slate-800">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="md:col-span-4 space-y-4">
              <div className="inline-flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/Untitled_Design_17a3a79b.png"
                  alt="Grow My School"
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 object-contain rounded-md bg-white p-0.5"
                />
                <span className="font-display text-xl font-bold text-white">Grow My School</span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
                {activeSchool.name} — {activeSchool.city}. Creative school storytelling united with multi-school ERP, portals, and Gemini intelligence.
              </p>
              <button
                type="button"
                onClick={() => setRouteFinderOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#06203A] bg-white rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                Browse all 203 pages
              </button>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-sm">
              <h4 className="font-display text-white font-semibold mb-3">School</h4>
              {[
                ['About Us', '/about'],
                ['Our Journey', '/our-journey'],
                ['Faculty', '/faculty'],
                ['Fee Structure', '/fee-structure'],
                ['Careers', '/careers'],
              ].map(([label, slug]) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => navigate(slug)}
                  className="block text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <h4 className="font-display text-white font-semibold mb-3">Creative Worlds</h4>
              {[
                ['Virtual Campus Tour', '/virtual-tour'],
                ['Interactive School Map', '/campus-map'],
                ['360° Campus Experience', '/campus-360'],
                ['Our Achievers Universe', '/achievers-universe'],
                ['Student Projects Showcase', '/projects-showcase'],
                ['School Annual Magazine', '/annual-magazine'],
              ].map(([label, slug]) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => navigate(slug)}
                  className="block text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <h4 className="font-display text-white font-semibold mb-3">Connected Portals</h4>
              {[
                ['Admission & Enquiry CRM', '/admissions/crm'],
                ['School Admin / Principal ERP', '/admin/dashboard'],
                ['Teacher Portal', '/teacher/dashboard'],
                ['Student Learning Universe', '/student/learning-universe'],
                ['Parent Portal', '/parent/dashboard'],
                ['Super Admin SaaS', '/super/dashboard'],
                ['AI School Assistant', '/advanced/ai-assistant'],
              ].map(([label, slug]) => (
                <button
                  key={slug}
                  type="button"
                  onClick={() => navigate(slug)}
                  className="block text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <p>© 2026 Grow My School Ecosystem · Demo workspace clearly separated from live verified records.</p>
            <div className="flex items-center gap-5">
              <button type="button" onClick={() => navigate('/privacy')} className="hover:text-white cursor-pointer">
                Privacy Policy
              </button>
              <button type="button" onClick={() => navigate('/terms')} className="hover:text-white cursor-pointer">
                Terms &amp; Conditions
              </button>
              <button type="button" onClick={() => navigate('/login')} className="hover:text-white cursor-pointer">
                Sign In
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
