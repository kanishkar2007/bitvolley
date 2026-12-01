import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { User, Lock, ArrowRight, Database, UserPlus, Phone, CheckCircle2, Smartphone, ShieldCheck, ShieldAlert } from 'lucide-react';

interface LoginProps {
  onOpenSupabaseModal: () => void;
  onOpenInstallModal: () => void;
}

export const Login: React.FC<LoginProps> = ({ onOpenSupabaseModal, onOpenInstallModal }) => {
  const { login, registerAdmin } = useAuth();
  const { config, hasAdmin } = useApp();

  const [activeMode, setActiveMode] = useState<'signin' | 'register_admin'>('signin');

  // Sign In State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Admin Registration State (Only used if hasAdmin is false)
  const [adminFullName, setAdminFullName] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminSuccessMsg, setAdminSuccessMsg] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setErrorMsg('Please enter both username and password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');
    const result = await login(username, password);
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.message || 'Login failed. Please verify credentials.');
    }
  };

  const handleRegisterAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasAdmin) {
      setErrorMsg('An Admin already exists. Account creation is restricted to the Admin dashboard.');
      return;
    }

    if (!adminFullName || !adminUsername || !adminPassword) {
      setErrorMsg('Please fill in your Name, Username, and Password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');
    const result = await registerAdmin({
      full_name: adminFullName.trim(),
      username: adminUsername.trim().toLowerCase(),
      password_plain: adminPassword.trim(),
      phone: adminPhone.trim(),
    });
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.message || 'Could not register admin account.');
    } else {
      setAdminSuccessMsg('Admin account created! Logging you in...');
    }
  };

  // If an admin exists, mode is strictly locked to 'signin'
  const currentMode = hasAdmin ? 'signin' : activeMode;

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Ambient Volleyball Court Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-orange-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-sky-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Top right actions */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <button
          onClick={onOpenInstallModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-orange-500/10 border border-orange-500/30 text-orange-300 hover:border-orange-400 transition"
        >
          <Smartphone className="w-3.5 h-3.5 text-orange-400" />
          <span>Install App / APK</span>
        </button>

        <button
          onClick={onOpenSupabaseModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-900/80 border border-slate-700 text-slate-300 hover:border-orange-500 transition"
        >
          <Database className="w-3.5 h-3.5 text-orange-400" />
          <span>{config.useLiveSupabase && config.supabaseUrl ? 'Supabase Live' : 'Demo DB'}</span>
        </button>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Header Branding */}
        <div className="text-center mb-6">
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-tr from-orange-600 via-amber-500 to-yellow-400 text-white shadow-2xl shadow-orange-500/40 mb-3 border-2 border-white/20 animate-bounce"
            style={{ animationDuration: '3s' }}
          >
            <span className="text-4xl">🏐</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white m-0">
            BIT<span className="text-orange-500">VOLLEY</span>
          </h1>
          <p className="text-sm font-medium text-slate-400 mt-1">
            Volleyball Attendance & Squad Portal
          </p>
        </div>

        {/* If no admin exists yet, show the setup banner & tab */}
        {!hasAdmin ? (
          <div className="mb-4">
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-xs text-amber-300 mb-3 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-amber-200">First-Time Setup Required:</strong>
                <p className="mt-0.5 text-amber-300/90">
                  Register as the Head Coach to initialize your team. Once registered, all player & coach accounts can only be created inside the Coach Dashboard.
                </p>
              </div>
            </div>

            <div className="flex bg-slate-900/90 p-1 rounded-2xl border border-slate-800 backdrop-blur-xl">
              <button
                type="button"
                onClick={() => {
                  setActiveMode('register_admin');
                  setErrorMsg('');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  currentMode === 'register_admin'
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Create Master Coach</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveMode('signin');
                  setErrorMsg('');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                  currentMode === 'signin'
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            </div>
          </div>
        ) : null}

        {/* Main Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium rounded-xl flex items-center gap-2">
              <span>⚠️</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {adminSuccessMsg && (
            <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{adminSuccessMsg}</span>
            </div>
          )}

          {currentMode === 'signin' ? (
            /* ================= SIGN IN FORM ================= */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-orange-400" />
                  Username / Player ID
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. chandru01 or j31"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-orange-400" />
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-orange-500/30 transition flex items-center justify-center gap-2 group disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Verifying...' : 'Sign In to Squad'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="mt-5 pt-4 border-t border-slate-800/80">
                <div className="p-3 bg-slate-950/70 border border-slate-800/90 rounded-2xl flex items-start gap-2.5 text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-200">Coach-Managed Accounts Only</p>
                    <p className="text-slate-400 mt-0.5 leading-relaxed">
                      All player and staff accounts are strictly issued by the Coach. Ask your Coach for your login username and password.
                    </p>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            /* ================= CREATE ADMIN / COACH FORM ================= */
            <form onSubmit={handleRegisterAdminSubmit} className="space-y-4">
              <div className="p-3 bg-orange-500/10 border border-orange-500/20 rounded-xl text-xs text-orange-300">
                👑 <strong>Head Coach Registration:</strong> You will be given full Admin rights to create players, set passwords, and run live OTP sessions.
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-orange-400" />
                  Your Name / Coach Title *
                </label>
                <input
                  type="text"
                  required
                  value={adminFullName}
                  onChange={(e) => setAdminFullName(e.target.value)}
                  placeholder="e.g. Coach Kani / Vikram Singh"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-orange-400" />
                  Admin Username *
                </label>
                <input
                  type="text"
                  required
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                  placeholder="e.g. kani_admin"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm font-mono focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-orange-400" />
                  Admin Password *
                </label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Create a secure password"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm font-mono focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-orange-400" />
                  Phone Number (Optional)
                </label>
                <input
                  type="text"
                  value={adminPhone}
                  onChange={(e) => setAdminPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-orange-500/30 transition flex items-center justify-center gap-2 group disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Creating Admin Profile...' : 'Register as Coach Admin'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
          )}
        </div>

        {/* Footer info */}
        <p className="text-center text-xs text-slate-500 mt-6">
          🏐 BITVOLLEY Squad Portal • Web & APK Ready
        </p>
      </div>
    </div>
  );
};
