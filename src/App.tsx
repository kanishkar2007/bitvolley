import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SupabaseConfigModal } from './components/SupabaseConfigModal';
import { InstallAppModal } from './components/InstallAppModal';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { PlayerManagement } from './pages/admin/PlayerManagement';
import { SessionManager } from './pages/admin/SessionManager';
import { AttendanceReports } from './pages/admin/AttendanceReports';

// Player Pages
import { PlayerDashboard } from './pages/player/PlayerDashboard';
import { MarkAttendanceView } from './pages/player/MarkAttendanceModal';
import { PlayerProfile } from './pages/player/PlayerProfile';

// Watermark Component
const Watermark: React.FC<{ hasBottomNav?: boolean }> = ({ hasBottomNav }) => (
  <div
    className={`fixed z-50 pointer-events-none select-none transition-all duration-300 ${
      hasBottomNav ? 'bottom-20 right-3 md:bottom-3 md:right-4' : 'bottom-3 right-3'
    }`}
  >
    <div className="flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-slate-950/80 border border-slate-800/80 backdrop-blur-md shadow-lg shadow-black/40 text-[11px] font-mono font-black tracking-widest text-slate-400">
      <span className="text-orange-500">K</span>
      <span className="text-slate-300">#</span>
    </div>
  </div>
);

const ADMIN_ROUTES: Record<string, string> = {
  dashboard: '/admin',
  players: '/admin/players',
  sessions: '/admin/sessions',
  reports: '/admin/reports',
};

const PLAYER_ROUTES: Record<string, string> = {
  dashboard: '/player',
  mark: '/player/mark',
  profile: '/player/profile',
};

const pathToTab = (pathname: string, role: 'admin' | 'player'): string => {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (role === 'admin') {
    if (clean === '/admin/players') return 'players';
    if (clean === '/admin/sessions') return 'sessions';
    if (clean === '/admin/reports') return 'reports';
    return 'dashboard';
  }
  if (clean === '/player/mark') return 'mark';
  if (clean === '/player/profile') return 'profile';
  return 'dashboard';
};

const AppContent: React.FC = () => {
  const { currentUser, isLoading } = useAuth();
  const [pathname, setPathname] = useState<string>(() => window.location.pathname || '/');
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);

  const navigate = useCallback((nextPath: string) => {
    const normalized = nextPath || '/';
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setPathname(normalized);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Automatically enforce route redirects based on auth state
  useEffect(() => {
    if (isLoading) return;
    const clean = pathname.replace(/\/+$/, '') || '/';

    if (!currentUser) {
      if (clean !== '/login') {
        navigate('/login');
      }
      return;
    }

    const defaultHome = currentUser.role === 'admin' ? '/admin' : '/player';
    if (clean === '/' || clean === '/login') {
      navigate(defaultHome);
    }
  }, [currentUser, isLoading, pathname, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center text-3xl shadow-xl shadow-orange-500/30 animate-bounce">
          🏐
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 animate-pulse">
          Loading BITVOLLEY Attendance...
        </p>
        <Watermark />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <>
        <Login
          onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
          onOpenInstallModal={() => setIsInstallModalOpen(true)}
        />
        <SupabaseConfigModal
          isOpen={isSupabaseModalOpen}
          onClose={() => setIsSupabaseModalOpen(false)}
        />
        <InstallAppModal
          isOpen={isInstallModalOpen}
          onClose={() => setIsInstallModalOpen(false)}
        />
        <Watermark />
      </>
    );
  }

  const isAdminRoute = pathname.startsWith('/admin');
  const isPlayerRoute = pathname.startsWith('/player');
  const currentTab = pathToTab(pathname, currentUser.role);
  const roleHome = currentUser.role === 'admin' ? '/admin' : '/player';

  const setCurrentTab = (tab: string) => {
    const routes = currentUser.role === 'admin' ? ADMIN_ROUTES : PLAYER_ROUTES;
    navigate(routes[tab] || roleHome);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
      />

      {/* Protected Main App Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {isAdminRoute || (!isPlayerRoute && currentUser.role === 'admin') ? (
          <ProtectedRoute allowedRoles={['admin']} redirectTo="/player" onNavigate={navigate}>
            {currentTab === 'dashboard' && <AdminDashboard setCurrentTab={setCurrentTab} />}
            {currentTab === 'players' && <PlayerManagement />}
            {currentTab === 'sessions' && <SessionManager />}
            {currentTab === 'reports' && <AttendanceReports />}
          </ProtectedRoute>
        ) : (
          <ProtectedRoute allowedRoles={['player']} redirectTo="/admin" onNavigate={navigate}>
            {currentTab === 'dashboard' && <PlayerDashboard setCurrentTab={setCurrentTab} />}
            {currentTab === 'mark' && <MarkAttendanceView />}
            {currentTab === 'profile' && <PlayerProfile />}
          </ProtectedRoute>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav currentTab={currentTab} setCurrentTab={setCurrentTab} />

      {/* Modals */}
      <SupabaseConfigModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
      />
      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />

      {/* Persistent Bottom-Right Watermark */}
      <Watermark hasBottomNav={true} />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </AuthProvider>
  );
}
