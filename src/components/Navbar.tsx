import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import {
  ShieldAlert,
  User,
  LogOut,
  Database,
  ChevronDown,
  Sparkles,
  Users,
  CalendarCheck,
  BarChart3,
  Flame,
  Smartphone,
} from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenSupabaseModal: () => void;
  onOpenInstallModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab, onOpenSupabaseModal, onOpenInstallModal }) => {
  const { currentUser, logout } = useAuth();
  const { config, activeSession } = useApp();
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-400 flex items-center justify-center text-white shadow-lg shadow-orange-500/30">
              <span className="text-xl">🏐</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black tracking-tight text-white m-0">BIT<span className="text-orange-500">VOLLEY</span></h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400 border border-orange-500/30">
                  ATTENDANCE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 m-0">Volleyball Team Management</p>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setCurrentTab('dashboard')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                currentTab === 'dashboard'
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              {isAdmin ? 'Coach Dashboard' : 'My Attendance'}
            </button>

            {isAdmin ? (
              <>
                <button
                  onClick={() => setCurrentTab('players')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                    currentTab === 'players'
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  Player Roster & Logins
                </button>
                <button
                  onClick={() => setCurrentTab('sessions')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 relative ${
                    currentTab === 'sessions'
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  Sessions & Live OTP
                  {activeSession && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping absolute -top-0.5 -right-0.5" />
                  )}
                </button>
                <button
                  onClick={() => setCurrentTab('reports')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                    currentTab === 'reports'
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <CalendarCheck className="w-3.5 h-3.5" />
                  Attendance Matrix
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setCurrentTab('mark')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                    currentTab === 'mark'
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Punch OTP Attendance
                </button>
                <button
                  onClick={() => setCurrentTab('profile')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                    currentTab === 'profile'
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  Player Profile
                </button>
              </>
            )}
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center gap-2">
            {/* Install App / APK Download Button */}
            <button
              onClick={onOpenInstallModal}
              title="Download or Install app for Android & iPhone"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-orange-500/20 to-amber-500/20 border border-orange-500/40 text-orange-300 hover:text-white hover:border-orange-400 transition"
            >
              <Smartphone className="w-3.5 h-3.5 text-orange-400" />
              <span className="hidden sm:inline">Install APK / App</span>
            </button>

            {/* Supabase Status Pill */}
            <button
              onClick={onOpenSupabaseModal}
              title="Click to configure Supabase Database"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                config.useLiveSupabase && config.supabaseUrl
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
              }`}
            >
              <Database className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">
                {config.useLiveSupabase && config.supabaseUrl ? 'Supabase Live' : 'Demo DB'}
              </span>
            </button>

            {/* User Account / Role Badge with Quick Switcher */}
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1.5 pl-2 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 transition"
              >
                <div className="w-7 h-7 rounded-lg bg-orange-600/30 text-orange-400 flex items-center justify-center font-bold text-xs border border-orange-500/30">
                  {isAdmin ? '👑' : currentUser.jersey_number !== undefined && currentUser.jersey_number !== null ? `#${currentUser.jersey_number}` : '🏐'}
                </div>
                <div className="text-left hidden lg:block">
                  <div className="text-xs font-bold text-white leading-tight flex items-center gap-1">
                    {currentUser.full_name}
                    {isAdmin && <ShieldAlert className="w-3 h-3 text-amber-400 inline" />}
                  </div>
                  <div className="text-[10px] text-slate-400 leading-tight">
                    {isAdmin ? 'Head Coach / Admin' : `${currentUser.position}`}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 mr-1" />
              </button>

              {/* User Account Dropdown */}
              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-60 bg-slate-900 border border-slate-750 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-2 border-b border-slate-800">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Signed in as
                    </span>
                    <p className="text-xs font-bold text-white truncate">{currentUser.full_name}</p>
                    <p className="text-[11px] text-orange-400">@{currentUser.username} • {currentUser.role.toUpperCase()}</p>
                  </div>

                  <div className="mt-1 px-1">
                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        void logout();
                      }}
                      className="w-full px-3 py-2 text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg flex items-center gap-2 transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
