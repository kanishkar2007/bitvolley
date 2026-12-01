import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  redirectTo: string;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  redirectTo,
  onNavigate,
  children,
}) => {
  const { currentUser, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!currentUser) {
      onNavigate('/login');
      return;
    }
    if (!allowedRoles.includes(currentUser.role)) {
      onNavigate(redirectTo);
    }
  }, [currentUser, isLoading, allowedRoles, redirectTo, onNavigate]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 animate-pulse">
          Verifying Session...
        </p>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  if (!allowedRoles.includes(currentUser.role)) {
    return (
      <div className="max-w-md mx-auto mt-16 p-6 bg-slate-900 border border-red-500/30 rounded-3xl text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-black text-white">Protected Route — Access Denied</h2>
        <p className="text-xs text-slate-400">
          Your account role ({currentUser.role.toUpperCase()}) does not have permission to view this page.
        </p>
        <button
          onClick={() => onNavigate(redirectTo)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Go to My Dashboard
        </button>
      </div>
    );
  }

  return <>{children}</>;
};
