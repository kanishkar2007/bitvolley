import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  Filter,
  Search,
  Check,
  X,
} from 'lucide-react';

export const AttendanceReports: React.FC = () => {
  const { profiles, sessions, records, adminSetAttendance, getPlayerSummary } = useApp();
  const [selectedSessionId, setSelectedSessionId] = useState<string>('all');
  const [filterEligibility, setFilterEligibility] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const players = profiles.filter(p => p.role === 'player');

  // Filter players based on search and eligibility
  const filteredPlayers = players.filter(player => {
    const stats = getPlayerSummary(player.id);
    const matchesSearch =
      player.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      player.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (player.jersey_number !== null && player.jersey_number !== undefined && player.jersey_number.toString().includes(searchTerm));

    if (!matchesSearch) return false;

    if (filterEligibility === 'elite') return stats.percentage >= 85;
    if (filterEligibility === 'eligible') return stats.percentage >= 75 && stats.percentage < 85;
    if (filterEligibility === 'warning') return stats.percentage < 75;

    return true;
  });

  const getRecord = (sessionId: string, playerId: string) => {
    return records.find(r => r.session_id === sessionId && r.player_id === playerId);
  };

  const handleExportCSV = () => {
    // Generate CSV
    const headers = ['Jersey #', 'Player Name', 'Position', 'Attendance %', 'Total Attended', 'Total Sessions'];
    const rows = players.map(p => {
      const stats = getPlayerSummary(p.id);
      return [
        p.jersey_number ?? 'N/A',
        `"${p.full_name}"`,
        p.position,
        `${stats.percentage}%`,
        stats.attended_sessions,
        stats.total_sessions,
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `volleyball_attendance_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-3xl">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-white m-0">Attendance Matrix & Records</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">
              {records.length} Check-ins Logged
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Complete attendance log. Click any cell to manually toggle attendance if a player had phone issues.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="w-full sm:w-auto px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 hover:text-white border border-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition"
        >
          <Download className="w-4 h-4 text-orange-400" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-2 flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search player name, position..."
            className="w-full bg-slate-950 border border-slate-750 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={filterEligibility}
            onChange={(e) => setFilterEligibility(e.target.value)}
            className="bg-slate-950 border border-slate-750 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-orange-500"
          >
            <option value="all">All Attendance Levels</option>
            <option value="elite">Elite (85%+)</option>
            <option value="eligible">Tournament Eligible (75%+)</option>
            <option value="warning">Alert (&lt;75%)</option>
          </select>

          <select
            value={selectedSessionId}
            onChange={(e) => setSelectedSessionId(e.target.value)}
            className="bg-slate-950 border border-slate-750 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-orange-500 max-w-[180px] truncate"
          >
            <option value="all">All Sessions Grid</option>
            {sessions.map(s => (
              <option key={s.id} value={s.id}>
                {s.session_date}: {s.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* MATRIX TABLE */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <th className="p-4 pl-6 sticky left-0 bg-slate-950 z-20 min-w-[200px]">Player</th>
                <th className="p-4 text-center min-w-[100px]">Rate</th>
                {selectedSessionId === 'all' ? (
                  sessions.slice(0, 6).map((sess) => (
                    <th key={sess.id} className="p-4 text-center min-w-[120px]">
                      <div className="text-[11px] font-bold text-white truncate max-w-[110px] mx-auto">
                        {sess.title}
                      </div>
                      <div className="text-[10px] text-slate-500 font-normal">
                        {sess.session_date}
                      </div>
                    </th>
                  ))
                ) : (
                  <th className="p-4 text-center min-w-[150px]">
                    {sessions.find(s => s.id === selectedSessionId)?.title}
                  </th>
                )}
                <th className="p-4 text-center min-w-[120px]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredPlayers.map((player) => {
                const stats = getPlayerSummary(player.id);
                const isElite = stats.percentage >= 85;
                const isEligible = stats.percentage >= 75;

                return (
                  <tr key={player.id} className="hover:bg-slate-850/50 transition">
                    {/* Player Info (Sticky left column) */}
                    <td className="p-4 pl-6 sticky left-0 bg-slate-900 z-10 font-medium">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-orange-400 text-xs">
                          {player.jersey_number !== null && player.jersey_number !== undefined ? `#${player.jersey_number}` : '🏐'}
                        </span>
                        <div>
                          <div className="font-bold text-white leading-snug">{player.full_name}</div>
                          <div className="text-[10px] text-sky-400">{player.position}</div>
                        </div>
                      </div>
                    </td>

                    {/* Overall Percentage */}
                    <td className="p-4 text-center">
                      <div className={`font-black text-sm ${isEligible ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {stats.percentage}%
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {stats.attended_sessions}/{stats.total_sessions}
                      </div>
                    </td>

                    {/* Session Cells */}
                    {selectedSessionId === 'all' ? (
                      sessions.slice(0, 6).map((sess) => {
                        const rec = getRecord(sess.id, player.id);
                        const isPresent = rec?.status === 'present';
                        const isExcused = rec?.status === 'excused';

                        return (
                          <td key={sess.id} className="p-4 text-center">
                            <button
                              onClick={() => {
                                const nextStatus = isPresent ? 'absent' : isExcused ? 'present' : 'present';
                                adminSetAttendance(sess.id, player.id, nextStatus);
                              }}
                              title="Click to toggle attendance"
                              className={`p-2 rounded-xl transition ${
                                isPresent
                                  ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                                  : isExcused
                                  ? 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
                                  : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                              }`}
                            >
                              {isPresent ? (
                                <CheckCircle2 className="w-5 h-5 mx-auto" />
                              ) : isExcused ? (
                                <Clock className="w-5 h-5 mx-auto" />
                              ) : (
                                <XCircle className="w-5 h-5 mx-auto text-slate-600 hover:text-red-400" />
                              )}
                            </button>
                          </td>
                        );
                      })
                    ) : (
                      <td className="p-4 text-center">
                        {(() => {
                          const rec = getRecord(selectedSessionId, player.id);
                          const isPresent = rec?.status === 'present';
                          return (
                            <button
                              onClick={() =>
                                adminSetAttendance(selectedSessionId, player.id, isPresent ? 'absent' : 'present')
                              }
                              className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 mx-auto transition ${
                                isPresent
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                  : 'bg-red-500/20 text-red-400 border border-red-500/30'
                              }`}
                            >
                              {isPresent ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                              <span>{isPresent ? 'Present (OTP Verified)' : 'Absent'}</span>
                            </button>
                          );
                        })()}
                      </td>
                    )}

                    {/* Eligibility Badge */}
                    <td className="p-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          isElite
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : isEligible
                            ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        {isElite ? 'Tournament Ready' : isEligible ? 'Eligible' : 'Warning'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
