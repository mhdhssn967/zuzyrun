import { lazy, Suspense, useEffect } from 'react';
import UI from './ui/UI';
import { useControls } from './hooks/useControls';

const GameCanvas = lazy(() => import('./game/GameCanvas'));
const SuperAdminDashboard = lazy(() => import('./admin/SuperAdminDashboard'));
const OutletDashboard = lazy(() => import('./admin/OutletDashboard'));

function useRouteManifest(path) {
  useEffect(() => {
    const manifestHref = path.startsWith('/superadmin')
      ? '/manifest-superadmin.json'
      : path.startsWith('/dashboard')
        ? '/manifest-dashboard.json'
        : null;
    if (!manifestHref) return;
    let link = document.querySelector('link[rel="manifest"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'manifest';
      document.head.appendChild(link);
    }
    link.href = manifestHref;
  }, [path]);
}

const AdminLoader = (
  <div className="min-h-screen w-screen bg-white flex items-center justify-center">
    <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-[#1B6B2F] animate-spin" />
  </div>
);

export default function App() {
  const path = typeof window !== 'undefined' ? window.location.pathname : '/';
  useRouteManifest(path);

  if (path.startsWith('/superadmin')) {
    if (path.startsWith('/dashboard')) {
    return (
      <Suspense fallback={AdminLoader}>
        <OutletDashboard />
      </Suspense>
    );
  }

  return (
      <Suspense fallback={<div style={{ padding: 24, fontFamily: 'Inter, sans-serif' }}>Loading SuperAdmin…</div>}>
        <SuperAdminDashboard />
      </Suspense>
    );
  }

  if (path.startsWith('/dashboard')) {
    if (path.startsWith('/dashboard')) {
    return (
      <Suspense fallback={AdminLoader}>
        <OutletDashboard />
      </Suspense>
    );
  }

  return (
      <div style={{ padding: 32, fontFamily: 'Inter, sans-serif' }}>
        <h1 style={{ color: '#146c24' }}>Mouzy Outlet Dashboard</h1>
        <p style={{ color: '#64748b', marginTop: 8 }}>Ready to build.</p>
      </div>
    );
  }

  if (path.startsWith('/dashboard')) {
    return (
      <Suspense fallback={AdminLoader}>
        <OutletDashboard />
      </Suspense>
    );
  }

  return <GameApp />;
}

function GameApp() {
  useControls();

  return (
    <>
      <Suspense fallback={<div className="loader"><i /><span>Lighting the forest…</span></div>}>
        <GameCanvas />
      </Suspense>
      <UI />
    </>
  );
}
