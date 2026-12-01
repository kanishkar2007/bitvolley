import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import type { UserProfile, VolleyballPosition, UserRole } from '../../types';
import {
  UserPlus,
  Copy,
  Check,
  Share2,
  Trash2,
  Edit2,
  Key,
  Phone,
  Search,
  Users,
  ShieldCheck,
  Sparkles,
  Eye,
  EyeOff,
  RefreshCw,
  FileSpreadsheet,
  Grid,
  List,
  Shield,
} from 'lucide-react';

const POSITIONS: VolleyballPosition[] = [
  'Outside Hitter',
  'Setter',
  'Middle Blocker',
  'Opposite Hitter',
  'Libero',
  'Defensive Specialist',
];

export const PlayerManagement: React.FC = () => {
  const { currentUser } = useAuth();
  const { profiles, createUserAccount, updatePlayer, deletePlayer, getPlayerSummary } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'vault'>('grid');
  const [roleFilter, setRoleFilter] = useState<'all' | 'player' | 'admin'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sharedId, setSharedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<UserProfile | null>(null);
  const [passwordTargetPlayer, setPasswordTargetPlayer] = useState<UserProfile | null>(null);
  const [newTargetPassword, setNewTargetPassword] = useState('');
  const [showPlainPasswords, setShowPlainPasswords] = useState(true);

  // Form State for Add / Edit
  const [accountRole, setAccountRole] = useState<UserRole>('player');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [jerseyNumber, setJerseyNumber] = useState<number | ''>('');
  const [position, setPosition] = useState<VolleyballPosition>('Outside Hitter');
  const [phone, setPhone] = useState('');
  const [heightCm, setHeightCm] = useState<number | ''>('');

  const totalPlayers = profiles.filter(p => p.role === 'player').length;
  const totalAdmins = profiles.filter(p => p.role === 'admin').length;

  const filteredMembers = profiles
    .filter(p => {
      if (roleFilter === 'player') return p.role === 'player';
      if (roleFilter === 'admin') return p.role === 'admin';
      return true;
    })
    .filter(p => {
      const q = searchQuery.toLowerCase();
      return (
        p.full_name.toLowerCase().includes(q) ||
        p.username.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q) ||
        (p.jersey_number !== null && p.jersey_number !== undefined && p.jersey_number.toString().includes(q)) ||
        (p.phone && p.phone.includes(q))
      );
    });

  const resetForm = () => {
    setAccountRole('player');
    setFullName('');
    setUsername('');
    setPassword('');
    setJerseyNumber('');
    setPosition('Outside Hitter');
    setPhone('');
    setHeightCm('');
    setEditingPlayer(null);
  };

  const generateRandomPassword = () => {
    const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
    let res = '';
    for (let i = 0; i < 6; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return 'bit' + res;
  };

  const handleGeneratePassword = () => {
    setPassword(generateRandomPassword());
  };

  const handleAutoSuggestUsername = (name: string) => {
    setFullName(name);
    if (!username && name) {
      const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
      if (accountRole === 'player') {
        const jNum = jerseyNumber ? jerseyNumber.toString() : Math.floor(Math.random() * 90 + 10).toString();
        setUsername(`${slug}${jNum}`);
      } else {
        setUsername(`${slug}_coach`);
      }
    }
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !username || !password) {
      alert('Please fill in Name, Username, and Password.');
      return;
    }

    const assignedPosition: VolleyballPosition =
      accountRole === 'player' ? position : ('Coach' as VolleyballPosition);

    try {
      if (editingPlayer) {
        await updatePlayer(editingPlayer.id, {
          full_name: fullName.trim(),
          username: username.toLowerCase().trim(),
          password_plain: password.trim(),
          role: accountRole,
          jersey_number: accountRole === 'player' ? (jerseyNumber === '' ? null : Number(jerseyNumber)) : 0,
          position: assignedPosition,
          phone: phone.trim(),
          height_cm: accountRole === 'player' ? (heightCm === '' ? null : Number(heightCm)) : null,
        });
      } else {
        await createUserAccount({
          full_name: fullName.trim(),
          username: username.toLowerCase().trim(),
          password_plain: password.trim(),
          role: accountRole,
          jersey_number: accountRole === 'player' ? (jerseyNumber === '' ? null : Number(jerseyNumber)) : 0,
          position: assignedPosition,
          phone: phone.trim(),
          height_cm: accountRole === 'player' ? (heightCm === '' ? null : Number(heightCm)) : null,
        });
      }

      resetForm();
      setShowAddModal(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save account.');
    }
  };

  const handleOpenPasswordModal = (member: UserProfile) => {
    setPasswordTargetPlayer(member);
    setNewTargetPassword(generateRandomPassword());
    setShowPasswordModal(true);
  };

  const handleSavePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordTargetPlayer || !newTargetPassword) return;

    try {
      await updatePlayer(passwordTargetPlayer.id, {
        password_plain: newTargetPassword.trim(),
      });

      setShowPasswordModal(false);
      handleCopyCredentials({ ...passwordTargetPlayer, password_plain: newTargetPassword.trim() });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update password.');
    }
  };

  const handleCopyCredentials = (member: UserProfile) => {
    const isPlayer = member.role === 'player';
    const text =
      `🏐 VOLLEYBALL SQUAD CREDENTIALS\n` +
      `Role: ${isPlayer ? 'Player' : 'Coach / Admin'}\n` +
      `Name: ${member.full_name}\n` +
      (isPlayer ? `Jersey: #${member.jersey_number ?? '-'} (${member.position})\n` : `Title: ${member.position}\n`) +
      `Username: ${member.username}\n` +
      `Password: ${member.password_plain}\n` +
      `Portal: ${window.location.origin}`;

    navigator.clipboard.writeText(text);
    setCopiedId(member.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleShareWhatsApp = (member: UserProfile) => {
    const isPlayer = member.role === 'player';
    const text = encodeURIComponent(
      `🏐 *Volleyball Squad Portal Credentials*\n\n` +
        `Hi *${member.full_name}*, here are your login details:\n` +
        `• *Role:* ${isPlayer ? `Player (#${member.jersey_number ?? '-'} ${member.position})` : `Coach / Admin (${member.position})`}\n` +
        `• *Username:* \`${member.username}\`\n` +
        `• *Password:* \`${member.password_plain}\`\n\n` +
        (isPlayer
          ? `Use this to punch in your OTP during training sessions!\n`
          : `Use this to manage attendance and sessions!\n`) +
        `${window.location.origin}`
    );

    const cleanPhone = member.phone ? member.phone.replace(/[^0-9]/g, '') : '';
    const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${text}` : `https://wa.me/?text=${text}`;
    window.open(url, '_blank');
    setSharedId(member.id);
    setTimeout(() => setSharedId(null), 2000);
  };

  const handleCopyAllCredentials = () => {
    const header = `🏐 === BITVOLLEY SQUAD CREDENTIALS VAULT ===\nGenerated on: ${new Date().toLocaleDateString()}\n\n`;
    const body = filteredMembers
      .map(
        (m) =>
          `[${m.role.toUpperCase()}] ${m.role === 'player' ? `#${m.jersey_number ?? '-'} ` : ''}${m.full_name} (${m.position})\n` +
          `   Username: ${m.username}\n` +
          `   Password: ${m.password_plain || 'N/A'}\n` +
          `   Phone: ${m.phone || 'N/A'}\n`
      )
      .join('\n');

    navigator.clipboard.writeText(header + body);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2500);
  };

  const startEdit = (member: UserProfile) => {
    setEditingPlayer(member);
    setAccountRole(member.role);
    setFullName(member.full_name);
    setUsername(member.username);
    setPassword(member.password_plain || '');
    setJerseyNumber(member.jersey_number ?? '');
    setPosition(member.position);
    setPhone(member.phone || '');
    setHeightCm(member.height_cm ?? '');
    setShowAddModal(true);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-8">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-black text-white m-0">Squad & Staff Credentials Vault</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-500/20 text-orange-400 border border-orange-500/30">
              {totalPlayers} Players
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
              {totalAdmins} Coaches/Admins
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            🔒 <strong>Admin-Only Privilege:</strong> Only logged-in coaches can create player and admin accounts with assigned passwords. Normal visitors cannot register.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleCopyAllCredentials}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition"
            title="Copy all usernames & passwords to clipboard"
          >
            {copiedAll ? <Check className="w-4 h-4 text-emerald-400" /> : <FileSpreadsheet className="w-4 h-4 text-orange-400" />}
            <span>{copiedAll ? 'All Logins Copied!' : 'Copy All Logins'}</span>
          </button>

          <button
            onClick={() => {
              resetForm();
              handleGeneratePassword();
              setShowAddModal(true);
            }}
            className="flex-1 sm:flex-none px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Add Player / Admin</span>
          </button>
        </div>
      </div>

      {/* Role Tabs & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-3.5 rounded-2xl">
        {/* Role Segmented Filter */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setRoleFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
              roleFilter === 'all'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>All</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30">
              {profiles.length}
            </span>
          </button>

          <button
            onClick={() => setRoleFilter('player')}
            className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
              roleFilter === 'player'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>🏐 Players</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30">
              {totalPlayers}
            </span>
          </button>

          <button
            onClick={() => setRoleFilter('admin')}
            className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
              roleFilter === 'admin'
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>🛡️ Admins / Coaches</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30">
              {totalAdmins}
            </span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, jersey #, role, username..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-750 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
          />
        </div>

        {/* Password Masker & Grid Switcher */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPlainPasswords(!showPlainPasswords)}
            className="px-3 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-750 rounded-xl text-xs text-slate-300 flex items-center gap-1.5 transition"
          >
            {showPlainPasswords ? <EyeOff className="w-3.5 h-3.5 text-slate-400" /> : <Eye className="w-3.5 h-3.5 text-orange-400" />}
            <span>{showPlainPasswords ? 'Mask Passwords' : 'Show Passwords'}</span>
          </button>

          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'grid' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
              title="Cards View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('vault')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'vault' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
              title="Credentials Vault Table"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ================= CREDENTIALS VAULT (TABLE VIEW) ================= */}
      {viewMode === 'vault' ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
          <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-orange-400" />
              <span className="text-xs font-black uppercase tracking-wider text-white">
                Team Credentials Vault
              </span>
            </div>
            <span className="text-[11px] text-slate-400">Manage usernames & passwords</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="p-3.5 pl-6">Role & Name</th>
                  <th className="p-3.5">Position / Title</th>
                  <th className="p-3.5 font-mono">Username</th>
                  <th className="p-3.5 font-mono">Password</th>
                  <th className="p-3.5 text-center">Status / Access</th>
                  <th className="p-3.5 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredMembers.map((member) => {
                  const isPlayer = member.role === 'player';
                  const stats = isPlayer ? getPlayerSummary(member.id) : null;
                  const isCopied = copiedId === member.id;
                  const isShared = sharedId === member.id;
                  const isSelf = currentUser?.id === member.id;

                  return (
                    <tr key={member.id} className="hover:bg-slate-850/50 transition">
                      <td className="p-3.5 pl-6 font-medium">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-8 h-8 rounded-lg border flex items-center justify-center font-black text-xs ${
                              isPlayer
                                ? 'bg-slate-800 border-slate-700 text-orange-400'
                                : 'bg-purple-950/60 border-purple-800/60 text-purple-300'
                            }`}
                          >
                            {isPlayer
                              ? member.jersey_number !== null && member.jersey_number !== undefined
                                ? `#${member.jersey_number}`
                                : '🏐'
                              : '🛡️'}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5 font-bold text-white leading-snug">
                              <span>{member.full_name}</span>
                              {isSelf && (
                                <span className="text-[9px] px-1.5 py-0.2 bg-amber-500/20 text-amber-300 rounded font-normal">
                                  You
                                </span>
                              )}
                            </div>
                            {member.phone && <div className="text-[10px] text-slate-400">{member.phone}</div>}
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5">
                        <span
                          className={`font-semibold px-2 py-0.5 rounded text-[11px] ${
                            isPlayer
                              ? 'text-sky-400 bg-sky-950/60 border border-sky-800/40'
                              : 'text-purple-300 bg-purple-950/60 border border-purple-800/40'
                          }`}
                        >
                          {member.position}
                        </span>
                      </td>

                      <td className="p-3.5 font-mono text-slate-200 font-bold">
                        @{member.username}
                      </td>

                      <td className="p-3.5">
                        <div className="inline-flex items-center gap-2">
                          <span className="font-mono text-orange-300 font-bold bg-orange-950/50 px-2.5 py-1 rounded border border-orange-900/50">
                            {showPlainPasswords ? member.password_plain || '******' : '••••••••'}
                          </span>
                          <button
                            onClick={() => handleOpenPasswordModal(member)}
                            className="p-1 text-slate-400 hover:text-orange-400 transition"
                            title="Reset / Change Password"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      <td className="p-3.5 text-center font-bold">
                        {isPlayer && stats ? (
                          <span className={stats.percentage >= 75 ? 'text-emerald-400' : 'text-amber-400'}>
                            {stats.percentage}%
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-purple-300 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-800/40">
                            Coach Admin
                          </span>
                        )}
                      </td>

                      <td className="p-3.5 pr-6 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleCopyCredentials(member)}
                            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg transition"
                            title="Copy Credentials"
                          >
                            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => handleShareWhatsApp(member)}
                            className="p-1.5 text-emerald-400 hover:text-emerald-300 bg-emerald-950/40 rounded-lg transition"
                            title="Share on WhatsApp"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => startEdit(member)}
                            className="p-1.5 text-slate-400 hover:text-sky-400 hover:bg-slate-800 rounded-lg transition"
                            title="Edit Account"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            disabled={isSelf}
                            onClick={() => {
                              if (isSelf) {
                                alert('You cannot delete your own active admin account.');
                                return;
                              }
                              if (confirm(`Remove ${member.full_name} (${member.role})?`)) {
                                deletePlayer(member.id);
                              }
                            }}
                            className={`p-1.5 rounded-lg transition ${
                              isSelf
                                ? 'text-slate-600 cursor-not-allowed'
                                : 'text-slate-400 hover:text-red-400 hover:bg-slate-800'
                            }`}
                            title={isSelf ? 'Cannot delete your own account' : 'Delete Account'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ================= GRID (CARDS VIEW) ================= */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMembers.map((member) => {
            const isPlayer = member.role === 'player';
            const stats = isPlayer ? getPlayerSummary(member.id) : null;
            const isCopied = copiedId === member.id;
            const isShared = sharedId === member.id;
            const isSelf = currentUser?.id === member.id;

            return (
              <div
                key={member.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition flex flex-col justify-between shadow-lg relative overflow-hidden group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-xl border flex items-center justify-center font-black text-lg shadow-md ${
                          isPlayer
                            ? 'bg-gradient-to-tr from-slate-800 to-slate-700 border-slate-600 text-orange-400'
                            : 'bg-gradient-to-tr from-purple-950 to-slate-800 border-purple-600/50 text-purple-300'
                        }`}
                      >
                        {isPlayer
                          ? member.jersey_number !== null && member.jersey_number !== undefined
                            ? `#${member.jersey_number}`
                            : '🏐'
                          : '🛡️'}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold text-white group-hover:text-orange-400 transition m-0">
                            {member.full_name}
                          </h3>
                          {isSelf && (
                            <span className="text-[9px] px-1.5 py-0.2 bg-amber-500/20 text-amber-300 rounded font-normal">
                              You
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                              isPlayer
                                ? 'text-sky-400 bg-sky-950/60 border border-sky-800/40'
                                : 'text-purple-300 bg-purple-950/60 border border-purple-800/40'
                            }`}
                          >
                            {member.position}
                          </span>
                          {isPlayer && member.height_cm && (
                            <span className="text-[11px] text-slate-400">{member.height_cm} cm</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      {isPlayer && stats ? (
                        <>
                          <div
                            className={`text-base font-black ${
                              stats.percentage >= 80
                                ? 'text-emerald-400'
                                : stats.percentage >= 65
                                ? 'text-amber-400'
                                : 'text-red-400'
                            }`}
                          >
                            {stats.percentage}%
                          </div>
                          <span className="text-[9px] uppercase font-bold text-slate-500">
                            {stats.attended_sessions}/{stats.total_sessions} Drills
                          </span>
                        </>
                      ) : (
                        <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider bg-purple-500/10 px-2 py-1 rounded-lg border border-purple-500/20">
                          Coach Admin
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Credentials Box */}
                  <div className="my-3 p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Username:</span>
                      <span className="font-mono font-bold text-slate-200">@{member.username}</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Key className="w-3 h-3 text-orange-400" /> Password:
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-orange-300 bg-orange-950/50 px-2 py-0.5 rounded border border-orange-900/50">
                          {showPlainPasswords ? member.password_plain || '******' : '••••••••'}
                        </span>
                        <button
                          onClick={() => handleOpenPasswordModal(member)}
                          className="text-[10px] text-orange-400 hover:text-orange-300 underline font-semibold ml-1"
                        >
                          Change
                        </button>
                      </div>
                    </div>

                    {member.phone && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" /> Phone:
                        </span>
                        <span className="text-slate-300">{member.phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleCopyCredentials(member)}
                      title="Copy Login Credentials"
                      className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-750 rounded-lg text-xs flex items-center gap-1.5 transition"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span className="text-[11px] font-semibold">{isCopied ? 'Copied' : 'Copy'}</span>
                    </button>

                    <button
                      onClick={() => handleShareWhatsApp(member)}
                      title="Share via WhatsApp"
                      className="p-2 text-emerald-400 hover:text-emerald-300 bg-emerald-950/40 hover:bg-emerald-950/80 border border-emerald-800/40 rounded-lg text-xs flex items-center gap-1 transition"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span className="text-[11px] font-semibold">{isShared ? 'Sent' : 'WhatsApp'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => startEdit(member)}
                      className="p-2 text-slate-400 hover:text-sky-400 hover:bg-slate-800 rounded-lg transition"
                      title="Edit Account"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      disabled={isSelf}
                      onClick={() => {
                        if (isSelf) {
                          alert('You cannot delete your own active admin account.');
                          return;
                        }
                        if (confirm(`Remove ${member.full_name} (${member.role})?`)) {
                          deletePlayer(member.id);
                        }
                      }}
                      className={`p-2 rounded-lg transition ${
                        isSelf ? 'text-slate-600 cursor-not-allowed' : 'text-slate-400 hover:text-red-400 hover:bg-slate-800'
                      }`}
                      title={isSelf ? 'Cannot delete your own account' : 'Delete Account'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filteredMembers.length === 0 && (
        <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-3xl p-8">
          <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">No accounts found</h3>
          <p className="text-xs text-slate-400 mt-1">Try adjusting your search filter or create a new account.</p>
        </div>
      )}

      {/* ================= ADD / EDIT ACCOUNT MODAL ================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {editingPlayer ? 'Edit Member Account' : 'Register New Member & Assign Credentials'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Coach creates accounts and distributes login details
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveAccount} className="space-y-4">
              {/* Account Role Selector */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">
                  Account Type / Role *
                </label>
                <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setAccountRole('player');
                      setPosition('Outside Hitter');
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                      accountRole === 'player'
                        ? 'bg-orange-500 text-white shadow-md'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>🏐 Player</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAccountRole('admin');
                      setPosition('Coach' as VolleyballPosition);
                    }}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                      accountRole === 'admin'
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>🛡️ Coach / Admin</span>
                  </button>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => handleAutoSuggestUsername(e.target.value)}
                  placeholder={accountRole === 'player' ? 'e.g. Rahul Sharma' : 'e.g. Coach Vikram'}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500"
                />
              </div>

              {/* Player Specific Fields */}
              {accountRole === 'player' ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                        Jersey Number (#)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="99"
                        value={jerseyNumber}
                        onChange={(e) => setJerseyNumber(e.target.value === '' ? '' : Number(e.target.value))}
                        placeholder="e.g. 7"
                        className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                        Court Position
                      </label>
                      <select
                        value={position}
                        onChange={(e) => setPosition(e.target.value as VolleyballPosition)}
                        className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500"
                      >
                        {POSITIONS.map((pos) => (
                          <option key={pos} value={pos}>
                            {pos}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                      Height (cm)
                    </label>
                    <input
                      type="number"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 185"
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </>
              ) : (
                /* Admin Specific Fields */
                <div className="p-3 bg-purple-950/40 border border-purple-800/40 rounded-xl text-xs text-purple-200 flex items-start gap-2">
                  <Shield className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <strong>Full Administrator Access:</strong>
                    <p className="mt-0.5 text-purple-300/80">
                      This user will have full access to create training sessions, generate live OTPs, and manage team credentials.
                    </p>
                  </div>
                </div>
              )}

              {/* Phone */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                  Phone / WhatsApp Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-750 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500"
                />
              </div>

              {/* Credential Assignment Section */}
              <div className="p-4 bg-slate-950 border border-orange-500/20 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5" />
                    Assigned Login Credentials
                  </span>
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    className="text-[11px] text-orange-400 hover:text-orange-300 font-semibold flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" /> Auto-Gen Password
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                      Assigned Username *
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                      placeholder={accountRole === 'player' ? 'e.g. rahul7' : 'e.g. vikram_coach'}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs font-mono focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                      Assigned Password *
                    </label>
                    <input
                      type="text"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="e.g. bit789"
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-xs font-mono focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-orange-500/20 transition"
                >
                  {editingPlayer ? 'Update Account' : 'Save & Issue Credentials'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= RESET PASSWORD MODAL ================= */}
      {showPasswordModal && passwordTargetPlayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Reset Account Password</h3>
                <p className="text-xs text-slate-400">
                  {passwordTargetPlayer.full_name} (@{passwordTargetPlayer.username}) • {passwordTargetPlayer.role}
                </p>
              </div>
            </div>

            <form onSubmit={handleSavePasswordChange} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    New Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setNewTargetPassword(generateRandomPassword())}
                    className="text-xs text-orange-400 hover:text-orange-300 font-semibold flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" /> Re-roll
                  </button>
                </div>

                <input
                  type="text"
                  required
                  value={newTargetPassword}
                  onChange={(e) => setNewTargetPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm font-mono focus:border-orange-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold rounded-xl shadow-lg shadow-orange-500/20 transition"
                >
                  Save & Copy New Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
