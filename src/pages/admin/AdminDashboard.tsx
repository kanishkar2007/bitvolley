import React from 'react';
import { useApp } from '../../context/AppContext';
import { AttendanceRing } from '../../components/AttendanceRing';
import {
  Users,
  Flame,
  CalendarCheck,
  AlertTriangle,
  Trophy,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';

interface AdminDashboardProps {
  setCurrentTab: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ setCurrentTab }) => {
  const { profiles, sessions, records, activeSession, getPlayerSummary } = useApp();

  const players = profiles.filter(p => p.role === 'player');

  // Calculate team overall attendance average
  const totalPossible = players.length * sessions.length;
  const totalAttended = records.filter(r => r.status === 'present').length;
  const teamAverage = totalPossible > 0 ? Math.round((totalAttended / totalPossible) * 100) : 0;

  // Ranked players by attendance percentage
  const rankedPlayers = [...players]
    .map(p => ({ player: p, stats: getPlayerSummary(p.id) }))
    .sort((a, b) => b.stats.percentage - a.stats.percentage);

  const topAttendees = rankedPlayers.slice(0, 3);
  const atRiskPlayers = rankedPlayers.filter(item => item.stats.percentage < 75);

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Coach Greeting & Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/20 text-xs font-bold">
              <span>🏐</span>
              <span>VOLLEYBALL COACH HEADQUARTERS</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white m-0">
              Welcome back, Coach!
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
              Track drill participation, issue player credentials, and generate instant OTPs for today's practice.
            </p>
          </div>

          {/* Team Average Ring */}
          <div className="flex items-center gap-4 bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
            <AttendanceRing percentage={teamAverage} size={90} strokeWidth={8} subLabel="Squad Avg" />
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Squad Health</div>
              <div className="text-sm font-bold text-white mt-0.5">
                {teamAverage >= 80 ? 'Tournament Ready 🏆' : 'Needs Consistency ⚡'}
              </div>
              <div className="text-[11px] text-slate-500">{players.length} Active Players</div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Session Quick Banner */}
      {activeSession ? (
        <div
          onClick={() => setCurrentTab('sessions')}
          className="bg-gradient-to-r from-orange-600/30 to-amber-600/20 border border-orange-500/50 rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:border-orange-400 transition group shadow-lg"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center font-bold shadow-md shadow-orange-500/30">
              <Flame className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase text-orange-400 tracking-wider">Live Session</span>
                <span className="font-mono text-xs font-bold text-white bg-slate-950 px-2 py-0.5 rounded border border-orange-500/30">
                  OTP: {activeSession.otp}
                </span>
              </div>
              <p className="text-sm font-bold text-white mt-0.5">{activeSession.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-orange-400 group-hover:translate-x-1 transition-transform">
            <span>View Sideline Display</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center font-bold">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">No session currently running</p>
              <p className="text-xs text-slate-400">Launch a session whenever the team takes the court.</p>
            </div>
          </div>

          <button
            onClick={() => setCurrentTab('sessions')}
            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md transition"
          >
            Start Session
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => setCurrentTab('players')}
          className="bg-slate-900 border border-slate-800 p-5 rounded-2xl cursor-pointer hover:border-slate-700 transition"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Squad Size</span>
            <Users className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-2xl font-black text-white">{players.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">Total registered volleyballers</p>
        </div>

        <div
          onClick={() => setCurrentTab('sessions')}
          className="bg-slate-900 border border-slate-800 p-5 rounded-2xl cursor-pointer hover:border-slate-700 transition"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Drills Held</span>
            <Flame className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-2xl font-black text-white">{sessions.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">Practices & Match days</p>
        </div>

        <div
          onClick={() => setCurrentTab('reports')}
          className="bg-slate-900 border border-slate-800 p-5 rounded-2xl cursor-pointer hover:border-slate-700 transition"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Logged Check-ins</span>
            <CalendarCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">{totalAttended}</div>
          <p className="text-[11px] text-slate-500 mt-1">Verified OTP punches</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">At Risk (&lt;75%)</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">{atRiskPlayers.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">Need tournament clearance</p>
        </div>
      </div>

      {/* Grid: Attendance Leaders & At-Risk Alert */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Leaderboard */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Attendance Honor Roll
              </h3>
            </div>
            <button
              onClick={() => setCurrentTab('reports')}
              className="text-xs text-orange-400 hover:text-orange-300 font-semibold flex items-center gap-1"
            >
              Full Roster <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {topAttendees.map((item, idx) => (
              <div
                key={item.player.id}
                className="bg-slate-950 border border-slate-800/80 rounded-2xl p-3.5 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                    idx === 0 ? 'bg-amber-400 text-slate-950' : idx === 1 ? 'bg-slate-300 text-slate-950' : 'bg-amber-700 text-white'
                  }`}>
                    {idx + 1}
                  </span>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>{item.player.full_name}</span>
                      <span className="text-[10px] text-orange-400 font-mono">#{item.player.jersey_number}</span>
                    </div>
                    <span className="text-[10px] text-slate-400">{item.player.position}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-sm font-black text-emerald-400">{item.stats.percentage}%</span>
                  <div className="text-[10px] text-slate-500">{item.stats.attended_sessions} Attended</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* At-Risk Warning Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Tournament Eligibility Alert
              </h3>
            </div>
            <span className="text-xs text-slate-400">Target: 75%</span>
          </div>

          {atRiskPlayers.length > 0 ? (
            <div className="space-y-3">
              {atRiskPlayers.map((item) => (
                <div
                  key={item.player.id}
                  className="bg-amber-950/20 border border-amber-500/30 rounded-2xl p-3.5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold flex items-center justify-center text-xs">
                      #{item.player.jersey_number ?? '-'}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-white">{item.player.full_name}</div>
                      <span className="text-[10px] text-amber-400">{item.player.position}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-black text-amber-400">{item.stats.percentage}%</span>
                    <div className="text-[10px] text-slate-400">
                      Missed {item.stats.total_sessions - item.stats.attended_sessions} Drills
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-slate-950 border border-slate-800 rounded-2xl">
              <span className="text-2xl">🎉</span>
              <h4 className="text-xs font-bold text-white mt-2">All players are above 75%!</h4>
              <p className="text-[11px] text-slate-400 mt-0.5">The entire squad qualifies for competition.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
