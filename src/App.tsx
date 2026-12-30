import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { PublicLayout } from './components/PublicLayout';
import { PublicPages } from './components/PublicPages';
import { PortalShell } from './components/PortalShell';
import { WorkspaceViews } from './components/WorkspaceViews';
import { AuthPages } from './components/AuthPages';
import { RouteFinderModal } from './components/RouteFinderModal';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F8FAFC] text-[#0B1F36] dark:bg-slate-950 dark:text-slate-100">
          <div className="max-w-md w-full bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 rounded-2xl p-6 space-y-3">
            <h1 className="font-display text-xl font-bold text-[#062849] dark:text-white">Something went wrong</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B3966] dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg cursor-pointer"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ToastContainer() {
  const { toasts } = useApp();
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`px-4 py-2.5 rounded-lg text-xs font-medium shadow-lg border ${
            t.tone === 'error'
              ? 'bg-red-700 text-white border-red-800'
              : t.tone === 'success'
                ? 'bg-[#1B8F3A] text-white border-[#15702d]'
                : 'bg-[#06203A] text-white border-slate-800'
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}

function RouterView() {
  const { currentRoute } = useApp();

  if (currentRoute.section === 'public') {
    return (
      <PublicLayout>
        <PublicPages />
      </PublicLayout>
    );
  }

  if (currentRoute.section === 'auth') {
    return <AuthPages />;
  }

  return (
    <PortalShell>
      <WorkspaceViews />
    </PortalShell>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <RouterView />
        <RouteFinderModal />
        <ToastContainer />
      </AppProvider>
    </AppErrorBoundary>
  );
}
