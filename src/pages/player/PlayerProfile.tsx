import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { AttendanceRing } from '../../components/AttendanceRing';
import {
  User,
  Key,
  Phone,
  Shield,
} from 'lucide-react';

export const PlayerProfile: React.FC = () => {
  const { currentUser } = useAuth();
  const { getPlayerSummary } = useApp();

  if (!currentUser) return null;

  const stats = getPlayerSummary(currentUser.id);

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Player Identity Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Glow ambient background */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left relative z-10">
          {/* Volleyball Jersey Avatar */}
          <div className="relative">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-orange-600 via-amber-500 to-yellow-400 text-white flex flex-col items-center justify-center shadow-xl shadow-orange-500/30 border-4 border-slate-900 ring-4 ring-orange-500/30">
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-900">TEAM</span>
              <span className="font-mono text-3xl font-black text-white leading-none">
                {currentUser.jersey_number !== null && currentUser.jersey_number !== undefined ? `#${currentUser.jersey_number}` : '🏐'}
              </span>
            </div>
            <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500 text-white shadow-md">
              ACTIVE
            </span>
          </div>

          <div className="space-y-1.5 flex-1">
            <div className="inline-block px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-bold">
              {currentUser.position}
            </div>
            <h2 className="text-2xl font-black text-white m-0">{currentUser.full_name}</h2>
            <p className="text-xs text-slate-400">
              Volleyball Squad Member • Joined {new Date(currentUser.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
            </p>
          </div>

          <AttendanceRing percentage={stats.percentage} size={88} strokeWidth={7} subLabel="Rate" />
        </div>

        {/* Detailed Stats Grid */}
        <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-800 text-center">
          <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Height</span>
            <span className="text-base font-black text-white mt-0.5 block">
              {currentUser.height_cm ? `${currentUser.height_cm} cm` : 'N/A'}
            </span>
          </div>

          <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Streak</span>
            <span className="text-base font-black text-orange-400 mt-0.5 block">
              {stats.current_streak} Drills 🔥
            </span>
          </div>

          <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Status</span>
            <span className={`text-xs font-black uppercase mt-1 block ${
              stats.percentage >= 75 ? 'text-emerald-400' : 'text-amber-400'
            }`}>
              {stats.percentage >= 75 ? 'Cleared' : 'At Risk'}
            </span>
          </div>
        </div>
      </div>

      {/* Login Credentials & Security Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2">
          <Key className="w-4 h-4 text-orange-400" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Player Account & Credentials
          </h3>
        </div>

        <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-500" /> Username:
            </span>
            <span className="font-mono font-bold text-slate-200">@{currentUser.username}</span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-slate-500" /> Current Password:
            </span>
            <span className="font-mono font-bold text-orange-300 bg-orange-950/40 px-2 py-0.5 rounded border border-orange-900/40">
              {currentUser.password_plain || '••••••••'}
            </span>
          </div>

          {currentUser.phone && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-500" /> Registered Phone:
              </span>
              <span className="text-slate-200">{currentUser.phone}</span>
            </div>
          )}
        </div>

        <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-2xl flex items-start gap-3 text-xs text-slate-400">
          <Shield className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
          <p>
            Your account credentials are created and managed by Coach Vikram. If you need a password reset or change in jersey number, notify Coach at practice.
          </p>
        </div>
      </div>
    </div>
  );
};
