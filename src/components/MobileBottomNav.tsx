import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { BarChart3, Users, Flame, CalendarCheck, Sparkles, User } from 'lucide-react';

interface MobileBottomNavProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ currentTab, setCurrentTab }) => {
  const { currentUser } = useAuth();
  const { activeSession } = useApp();

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 pb-safe">
      <div className="grid grid-cols-4 h-16">
        {isAdmin ? (
          <>
            <button
              onClick={() => setCurrentTab('dashboard')}
              className={`flex flex-col items-center justify-center gap-1 transition ${
                currentTab === 'dashboard' ? 'text-orange-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              <span className="text-[10px]">Overview</span>
            </button>

            <button
              onClick={() => setCurrentTab('players')}
              className={`flex flex-col items-center justify-center gap-1 transition ${
                currentTab === 'players' ? 'text-orange-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-5 h-5" />
              <span className="text-[10px]">Squad</span>
            </button>

            <button
              onClick={() => setCurrentTab('sessions')}
              className={`flex flex-col items-center justify-center gap-1 relative transition ${
                currentTab === 'sessions' ? 'text-orange-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Flame className="w-5 h-5" />
                {activeSession && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-slate-900 absolute -top-0.5 -right-0.5 animate-pulse" />
                )}
              </div>
              <span className="text-[10px]">Live OTP</span>
            </button>

            <button
              onClick={() => setCurrentTab('reports')}
              className={`flex flex-col items-center justify-center gap-1 transition ${
                currentTab === 'reports' ? 'text-orange-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CalendarCheck className="w-5 h-5" />
              <span className="text-[10px]">Reports</span>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setCurrentTab('dashboard')}
              className={`flex flex-col items-center justify-center gap-1 transition col-span-1 ${
                currentTab === 'dashboard' ? 'text-orange-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              <span className="text-[10px]">My Stats</span>
            </button>

            <button
              onClick={() => setCurrentTab('mark')}
              className={`flex flex-col items-center justify-center gap-1 relative transition col-span-2 ${
                currentTab === 'mark' ? 'text-orange-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="px-5 py-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/30 flex items-center gap-1.5 -mt-3">
                <Sparkles className="w-4 h-4 animate-spin text-white" style={{ animationDuration: '4s' }} />
                <span className="text-xs font-black">ENTER OTP</span>
              </div>
              <span className="text-[9px] text-slate-400">Mark Attendance</span>
            </button>

            <button
              onClick={() => setCurrentTab('profile')}
              className={`flex flex-col items-center justify-center gap-1 transition col-span-1 ${
                currentTab === 'profile' ? 'text-orange-400 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <User className="w-5 h-5" />
              <span className="text-[10px]">Profile</span>
            </button>
          </>
        )}
      </div>
    </nav>
  );
};
