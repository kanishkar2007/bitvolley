import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { AttendanceRing } from '../../components/AttendanceRing';
import { VolleyballCourtVisual } from '../../components/VolleyballCourtVisual';
import {
  Sparkles,
  Flame,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
} from 'lucide-react';

interface PlayerDashboardProps {
  setCurrentTab: (tab: string) => void;
}

export const PlayerDashboard: React.FC<PlayerDashboardProps> = ({ setCurrentTab }) => {
  const { currentUser } = useAuth();
  const { sessions, records, activeSession, getPlayerSummary } = useApp();

  if (!currentUser) return null;

  const stats = getPlayerSummary(currentUser.id);

  // Check if current user marked attendance for active session
  const isCheckedInCurrentSession = activeSession
    ? records.some(r => r.session_id === activeSession.id && r.player_id === currentUser.id && r.status === 'present')
    : false;

  const isEligible = stats.percentage >= 75;

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Player Header Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-orange-950/30 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-400 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-orange-500/30 border-2 border-white/20">
              {currentUser.jersey_number !== null && currentUser.jersey_number !== undefined ? `#${currentUser.jersey_number}` : '🏐'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white m-0 tracking-tight">
                  {currentUser.full_name}
                </h2>
              </div>
              <p className="text-xs font-semibold text-orange-400 mt-0.5">
                {currentUser.position} • Squad Member
              </p>
              <span className="inline-block mt-1 text-[11px] text-slate-400">
                @{currentUser.username}
              </span>
            </div>
          </div>

          {/* Quick Attendance Circle */}
          <div className="flex items-center gap-4 bg-slate-950/80 border border-slate-800 p-3.5 rounded-2xl">
            <AttendanceRing percentage={stats.percentage} size={84} strokeWidth={7} subLabel="Overall" />
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400">Eligibility</div>
              <div className={`text-xs font-black mt-0.5 ${isEligible ? 'text-emerald-400' : 'text-amber-400'}`}>
                {isEligible ? 'Tournament Cleared ✅' : 'Attendance Alert ⚠️'}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {stats.attended_sessions} of {stats.total_sessions} Sessions
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Session Prompt */}
      {activeSession && (
        <div className="bg-gradient-to-r from-orange-600/30 via-slate-900 to-slate-900 border-2 border-orange-500/50 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/40 shrink-0">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-orange-400 bg-orange-950/60 px-2 py-0.5 rounded border border-orange-800/40">
                  TRAINING IN PROGRESS
                </span>
                {isCheckedInCurrentSession && (
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Marked
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-white mt-1">{activeSession.title}</h3>
              <p className="text-xs text-slate-400">{activeSession.session_type} • Ask coach for OTP</p>
            </div>
          </div>

          <button
            onClick={() => setCurrentTab('mark')}
            className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 shadow-lg ${
              isCheckedInCurrentSession
                ? 'bg-slate-800 text-slate-300 hover:bg-slate-750'
                : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-orange-500/30'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>{isCheckedInCurrentSession ? 'View Attendance Status' : 'Enter 6-Digit OTP'}</span>
          </button>
        </div>
      )}

      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Percentage</span>
          <div className={`text-2xl font-black ${isEligible ? 'text-emerald-400' : 'text-amber-400'}`}>
            {stats.percentage}%
          </div>
          <span className="text-[10px] text-slate-500">Threshold: 75%</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Drill Streak</span>
          <div className="text-2xl font-black text-orange-400 flex items-center gap-1">
            {stats.current_streak} <Flame className="w-4 h-4 text-orange-500 inline" />
          </div>
          <span className="text-[10px] text-slate-500">Consecutive sessions</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Drills Attended</span>
          <div className="text-2xl font-black text-white">{stats.attended_sessions}</div>
          <span className="text-[10px] text-slate-500">Out of {stats.total_sessions}</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Missed Sessions</span>
          <div className="text-2xl font-black text-slate-300">{stats.total_sessions - stats.attended_sessions}</div>
          <span className="text-[10px] text-slate-500">Unexcused</span>
        </div>
      </div>

      {/* Court Position & Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Your Court Position & Rotation
          </h3>
          <VolleyballCourtVisual
            position={currentUser.position}
            jerseyNumber={currentUser.jersey_number}
            playerName={currentUser.full_name}
          />
        </div>

        {/* Recent Session History */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-orange-400" />
            Session Attendance History
          </h3>

          <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
            {sessions.map((sess) => {
              const rec = records.find(r => r.session_id === sess.id && r.player_id === currentUser.id);
              const isPresent = rec?.status === 'present';
              const isExcused = rec?.status === 'excused';

              return (
                <div
                  key={sess.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-white">{sess.title}</div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <span>{sess.session_date}</span>
                      <span>•</span>
                      <span className="text-orange-400">{sess.session_type}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isPresent ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Present
                      </span>
                    ) : isExcused ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Excused
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-500/10 text-red-400 border border-red-500/20 flex items-center gap-1">
                        <XCircle className="w-3 h-3" />
                        Absent
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
