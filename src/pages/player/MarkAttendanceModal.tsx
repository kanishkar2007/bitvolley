import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  Check,
  Calendar,
} from 'lucide-react';

export const MarkAttendanceView: React.FC = () => {
  const { currentUser } = useAuth();
  const { activeSession, sessions, records, markAttendance, getPlayerSummary } = useApp();
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [otpInput, setOtpInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize selected session
  useEffect(() => {
    if (activeSession) {
      setSelectedSessionId(activeSession.id);
    } else if (sessions.length > 0 && !selectedSessionId) {
      setSelectedSessionId(sessions[0].id);
    }
  }, [activeSession, sessions, selectedSessionId]);

  if (!currentUser) return null;

  const playerStats = getPlayerSummary(currentUser.id);

  // Target session
  const targetSession = sessions.find(s => s.id === selectedSessionId) || activeSession || (sessions.length > 0 ? sessions[0] : null);

  // Check if player has already marked attendance for this session
  const currentSessionRecord = targetSession
    ? records.find(r => r.session_id === targetSession.id && r.player_id === currentUser.id && r.status === 'present')
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetSession) {
      setErrorMessage('No attendance session is currently selected.');
      return;
    }

    if (otpInput.trim().length !== 6) {
      setErrorMessage('Please enter the full 6-digit OTP code.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    const result = await markAttendance(targetSession.id, currentUser.id, otpInput.trim());
    setIsSubmitting(false);

    if (result.success) {
      setSuccessMessage(result.message);
      // Celebratory Confetti Burst
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#f97316', '#38bdf8', '#10b981', '#fbbf24'],
      });
      setOtpInput('');
    } else {
      setErrorMessage(result.message);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center space-y-2">
        <div
          className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-400 text-white flex items-center justify-center mx-auto shadow-lg shadow-orange-500/30 text-2xl animate-bounce"
          style={{ animationDuration: '2.5s' }}
        >
          🏐
        </div>
        <h2 className="text-xl font-black text-white tracking-tight m-0">
          Mark Today's Attendance
        </h2>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Enter the 6-digit session OTP announced by Coach on the court.
        </p>
      </div>

      {/* Main Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {targetSession ? (
          <div>
            {/* Session Selector / Details */}
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl mb-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  {targetSession.is_active ? 'Active Court Session' : 'Scheduled Session'}
                </span>
                <span className="text-[11px] text-slate-400 font-semibold">{targetSession.session_type}</span>
              </div>

              {/* If multiple sessions exist, allow selecting which one */}
              {sessions.length > 1 && (
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
                    Select Practice Session:
                  </label>
                  <select
                    value={targetSession.id}
                    onChange={(e) => {
                      setSelectedSessionId(e.target.value);
                      setErrorMessage('');
                      setSuccessMessage('');
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500"
                  >
                    {sessions.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.session_date}: {s.title} ({s.session_type})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <h3 className="text-base font-bold text-white">{targetSession.title}</h3>
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span>📅 {targetSession.session_date}</span>
                {targetSession.session_time && <span>⏰ {targetSession.session_time}</span>}
              </div>
            </div>

            {/* Check if already marked */}
            {currentSessionRecord ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-lg font-black text-white">Attendance Verified!</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    You have successfully checked into this session with OTP.
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-950 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verified at {currentSessionRecord.marked_at ? new Date(currentSessionRecord.marked_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Practice'}</span>
                </div>

                <div className="pt-4 border-t border-slate-800">
                  <p className="text-xs text-slate-400">
                    Current Attendance: <strong className="text-emerald-400">{playerStats.percentage}%</strong> • Streak: <strong className="text-orange-400">{playerStats.current_streak} Drills 🔥</strong>
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {errorMessage && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {successMessage && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium rounded-xl flex items-center gap-2">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>{successMessage}</span>
                  </div>
                )}

                <div>
                  <label className="block text-center text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
                    Enter 6-Digit Session OTP
                  </label>
                  <div className="max-w-xs mx-auto">
                    <input
                      type="text"
                      maxLength={6}
                      pattern="[0-9]*"
                      inputMode="numeric"
                      value={otpInput}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^0-9]/g, '');
                        setOtpInput(val);
                        setErrorMessage('');
                      }}
                      placeholder="• • • • • •"
                      className="w-full text-center text-3xl sm:text-4xl font-mono font-black tracking-[0.4em] py-4 bg-slate-950 border-2 border-orange-500/50 rounded-2xl text-white placeholder-slate-700 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-500/20 transition"
                    />
                  </div>
                  <p className="text-center text-[11px] text-slate-500 mt-2">
                    Coach updates the code on the sideline for each drill.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || otpInput.length !== 6}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg shadow-orange-500/30 transition flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isSubmitting ? 'Verifying Code...' : 'Submit & Mark Present'}</span>
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="text-center py-10 space-y-3">
            <Clock className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-base font-bold text-white">No active session at this moment</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Please ask your Coach to launch today's drill in the <strong>"Sessions & Live OTP"</strong> tab. The OTP form will appear here as soon as a session is created.
            </p>
          </div>
        )}
      </div>

      {/* Quick Player Stat Card */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="text-orange-400 font-bold">Jersey #{currentUser.jersey_number ?? '-'}</span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-300">{currentUser.position}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-slate-400">Total: {playerStats.attended_sessions}/{playerStats.total_sessions}</span>
          <span className="text-emerald-400 font-black">{playerStats.percentage}%</span>
        </div>
      </div>
    </div>
  );
};
