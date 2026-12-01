import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import type { SessionType } from '../../types';
import { generateOtp } from '../../lib/supabase';
import {
  Flame,
  Clock,
  Copy,
  Check,
  RefreshCw,
  PlusCircle,
  Users,
  Timer,
} from 'lucide-react';

export const SessionManager: React.FC = () => {
  const { sessions, records, profiles, activeSession, createNewSession, toggleSession } = useApp();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [copiedOtp, setCopiedOtp] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string>('');

  // Form states
  const [title, setTitle] = useState('');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [sessionTime, setSessionTime] = useState('');
  const [sessionType, setSessionType] = useState<SessionType>('Practice');
  const [durationHours, setDurationHours] = useState(2);
  const [currentOtp, setCurrentOtp] = useState(generateOtp());
  const [notes, setNotes] = useState('');

  const players = profiles.filter(p => p.role === 'player');

  // Real-time countdown for active session
  useEffect(() => {
    if (!activeSession) {
      setTimeLeft('');
      return;
    }

    const interval = setInterval(() => {
      const diff = new Date(activeSession.expires_at).getTime() - new Date().getTime();
      if (diff <= 0) {
        setTimeLeft('Expired');
      } else {
        const mins = Math.floor((diff / 1000 / 60) % 60);
        const hours = Math.floor(diff / 1000 / 60 / 60);
        setTimeLeft(`${hours}h ${mins}m remaining`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeSession]);

  const handleCopyOtp = (otp: string) => {
    navigator.clipboard.writeText(otp);
    setCopiedOtp(true);
    setTimeout(() => setCopiedOtp(false), 2000);
  };

  const handleCreateSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const expiresAt = new Date(Date.now() + durationHours * 3600 * 1000).toISOString();

    await createNewSession({
      title,
      session_date: sessionDate,
      session_time: sessionTime,
      session_type: sessionType,
      otp: currentOtp,
      expires_at: expiresAt,
      is_active: true,
      notes,
    });

    setShowCreateModal(false);
    setCurrentOtp(generateOtp());
  };

  const getSessionAttendees = (sessionId: string) => {
    return records.filter(r => r.session_id === sessionId && r.status === 'present');
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Top Banner & Launch Session Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-3xl">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-white m-0">Attendance Sessions & Live OTP</h2>
            {activeSession && (
              <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Live Session Active
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Generate time-limited OTPs for training sessions. Players enter the code to mark presence.
          </p>
        </div>

        <button
          onClick={() => {
            setCurrentOtp(generateOtp());
            setShowCreateModal(true);
          }}
          className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Launch New Session</span>
        </button>
      </div>

      {/* ACTIVE LIVE SESSION HERO DISPLAY */}
      {activeSession ? (
        <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-orange-950/40 border-2 border-orange-500/50 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          {/* Subtle volleyball court line ornament */}
          <div className="absolute top-0 right-0 w-64 h-64 border-l-2 border-b-2 border-orange-500/10 rounded-bl-full pointer-events-none" />

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-500 text-white shadow-md shadow-orange-500/40 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 animate-pulse" />
                  CURRENT ACTIVE SESSION
                </span>
                <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                  <Timer className="w-3.5 h-3.5 text-amber-400" />
                  {timeLeft || 'Calculating...'}
                </span>
              </div>

              <h3 className="text-2xl font-black text-white tracking-tight">
                {activeSession.title}
              </h3>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                <span className="bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700">
                  📅 {activeSession.session_date}
                </span>
                {activeSession.session_time && (
                  <span className="bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700">
                    ⏰ {activeSession.session_time}
                  </span>
                )}
                <span className="bg-orange-950/80 text-orange-300 border border-orange-800/50 px-2.5 py-1 rounded-lg font-semibold">
                  🏐 {activeSession.session_type}
                </span>
              </div>

              {activeSession.notes && (
                <p className="text-xs text-slate-400 italic pt-1 max-w-xl">
                  "{activeSession.notes}"
                </p>
              )}
            </div>

            {/* OTP Sideline Screen Card */}
            <div className="w-full lg:w-auto bg-slate-950/90 border border-orange-500/40 rounded-2xl p-5 text-center shadow-xl">
              <span className="text-[10px] font-black uppercase tracking-widest text-orange-400">
                GIVE THIS OTP TO PLAYERS
              </span>

              <div className="my-2 py-3 px-6 bg-gradient-to-r from-orange-500/10 to-amber-500/10 rounded-xl border border-orange-500/30 flex items-center justify-center gap-3">
                <span className="font-mono text-4xl sm:text-5xl font-black tracking-widest text-white court-glow">
                  {activeSession.otp}
                </span>
              </div>

              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => handleCopyOtp(activeSession.otp)}
                  className="px-4 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 flex items-center gap-1.5 transition"
                >
                  {copiedOtp ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedOtp ? 'Copied OTP' : 'Copy Code'}</span>
                </button>

                <button
                  onClick={() => toggleSession(activeSession.id, false)}
                  className="px-4 py-1.5 bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/40 text-xs font-semibold rounded-lg transition"
                >
                  End Session
                </button>
              </div>
            </div>
          </div>

          {/* Live Check-in Progress Bar */}
          <div className="mt-6 pt-6 border-t border-slate-800">
            {(() => {
              const attendees = getSessionAttendees(activeSession.id);
              const pct = players.length > 0 ? Math.round((attendees.length / players.length) * 100) : 0;
              return (
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-orange-400" />
                      Live Check-In Progress ({attendees.length} of {players.length} Players Marked)
                    </span>
                    <span className="font-bold text-orange-400">{pct}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-orange-500 to-emerald-400 transition-all duration-500 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center">
          <Clock className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">No active attendance session</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Ready to train? Launch a new session above to generate an instant OTP for your volleyball squad.
          </p>
        </div>
      )}

      {/* SESSION HISTORY LIST */}
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-orange-400" />
          All Scheduled & Past Sessions ({sessions.length})
        </h3>

        <div className="space-y-3">
          {sessions.map((sess) => {
            const attendees = getSessionAttendees(sess.id);
            const isLive = sess.is_active && new Date(sess.expires_at) > new Date();

            return (
              <div
                key={sess.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-slate-700 transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white">{sess.title}</h4>
                    {isLive ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        LIVE
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                        COMPLETED
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span>📅 {sess.session_date}</span>
                    {sess.session_time && <span>⏰ {sess.session_time}</span>}
                    <span className="text-orange-400 font-semibold">• {sess.session_type}</span>
                    <span className="font-mono text-slate-300">OTP: {sess.otp}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-right">
                    <div className="text-sm font-bold text-white">
                      {attendees.length} / {players.length}
                    </div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Attended</span>
                  </div>

                  <button
                    onClick={() => toggleSession(sess.id, !sess.is_active)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      sess.is_active
                        ? 'bg-red-950/40 text-red-300 border border-red-800/40 hover:bg-red-900/50'
                        : 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/40 hover:bg-emerald-900/50'
                    }`}
                  >
                    {sess.is_active ? 'Close' : 'Reactivate'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CREATE SESSION MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Launch Attendance Session</h3>
                  <p className="text-xs text-slate-400">Generate an OTP for today's drill / match</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleCreateSessionSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                  Session Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Evening Jump Serve & Scrimmage"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Session Type
                  </label>
                  <select
                    value={sessionType}
                    onChange={(e) => setSessionType(e.target.value as SessionType)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500"
                  >
                    <option value="Practice">Practice Drill</option>
                    <option value="Match">Practice Match</option>
                    <option value="Conditioning">Strength & Conditioning</option>
                    <option value="Tactics">Tactical Video / Rotation</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Timing
                  </label>
                  <input
                    type="text"
                    value={sessionTime}
                    onChange={(e) => setSessionTime(e.target.value)}
                    placeholder="06:30 AM - 08:30 AM"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    OTP Valid Duration
                  </label>
                  <select
                    value={durationHours}
                    onChange={(e) => setDurationHours(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500"
                  >
                    <option value={1}>1 Hour</option>
                    <option value={2}>2 Hours (Standard)</option>
                    <option value={3}>3 Hours</option>
                    <option value={5}>5 Hours (Tournament Day)</option>
                  </select>
                </div>
              </div>

              {/* OTP Generator Preview */}
              <div className="p-4 bg-slate-950 border border-orange-500/30 rounded-2xl text-center space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Generated Session OTP
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentOtp(generateOtp())}
                    className="text-xs text-orange-400 hover:text-orange-300 flex items-center gap-1 font-semibold"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Re-roll
                  </button>
                </div>

                <div className="py-2">
                  <span className="font-mono text-3xl sm:text-4xl font-black tracking-widest text-orange-400">
                    {currentOtp}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Players will be prompted to enter this code on their mobile app or web portal.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                  Coaching Drills / Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Focus on block transitions, float serve receive..."
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-orange-500/20 transition"
                >
                  Start Session & Activate OTP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
