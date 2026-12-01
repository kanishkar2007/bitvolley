import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { UserProfile, AttendanceSession, AttendanceRecord, PlayerAttendanceSummary, AppConfig } from '../types';

const CONFIG_KEY = 'volleyball_app_config';
const STORAGE_PROFILES_KEY = 'volleyball_profiles';
const STORAGE_SESSIONS_KEY = 'volleyball_sessions';
const STORAGE_RECORDS_KEY = 'volleyball_records';

export const usernameToAuthEmail = (username: string): string => {
  const clean = username.trim().toLowerCase();
  return clean.includes('@') ? clean : `${clean}@bitvolley.app`;
};

// Load stored config or environment variables (supports both publishable and legacy anon keys)
export const getStoredConfig = (): AppConfig => {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const saved = localStorage.getItem(CONFIG_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved) as AppConfig;
      if (parsed.supabaseUrl && parsed.supabaseAnonKey) {
        return parsed;
      }
    } catch {
      // ignore invalid JSON
    }
  }

  return {
    supabaseUrl: envUrl,
    supabaseAnonKey: envKey,
    useLiveSupabase: Boolean(envUrl && envKey),
  };
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const generateUuid = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

let supabaseInstance: SupabaseClient | null = null;
let cachedConfigKey = '';

export const saveConfig = (config: AppConfig) => {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  supabaseInstance = null;
  cachedConfigKey = '';
};

export const getSupabaseClient = (): SupabaseClient | null => {
  const config = getStoredConfig();
  if (config.supabaseUrl && config.supabaseAnonKey && config.useLiveSupabase) {
    const nextKey = `${config.supabaseUrl}::${config.supabaseAnonKey}`;
    if (!supabaseInstance || cachedConfigKey !== nextKey) {
      supabaseInstance = createClient(config.supabaseUrl, config.supabaseAnonKey);
      cachedConfigKey = nextKey;
    }
    return supabaseInstance;
  }
  return null;
};

// Local storage init (Clean, no destructive purge)
const initLocalStorage = () => {
  if (!localStorage.getItem(STORAGE_PROFILES_KEY)) {
    localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_SESSIONS_KEY)) {
    localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_RECORDS_KEY)) {
    localStorage.setItem(STORAGE_RECORDS_KEY, JSON.stringify([]));
  }
};
initLocalStorage();

// Helper: Local Server DB Sync (/api/db) for Wi-Fi cross-device sync in local mode
const fetchServerDb = async (): Promise<{ profiles: UserProfile[]; sessions: AttendanceSession[]; records: AttendanceRecord[] } | null> => {
  try {
    const res = await fetch('/api/db');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.profiles) && Array.isArray(data.sessions) && Array.isArray(data.records)) {
        localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(data.profiles));
        localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(data.sessions));
        localStorage.setItem(STORAGE_RECORDS_KEY, JSON.stringify(data.records));
        return data;
      }
    }
  } catch {
    // Running on static hosting or offline
  }
  return null;
};

const pushServerDb = async (data: { profiles?: UserProfile[]; sessions?: AttendanceSession[]; records?: AttendanceRecord[] }) => {
  try {
    const rawProfiles = localStorage.getItem(STORAGE_PROFILES_KEY);
    const rawSessions = localStorage.getItem(STORAGE_SESSIONS_KEY);
    const rawRecords = localStorage.getItem(STORAGE_RECORDS_KEY);

    const payload = {
      profiles: data.profiles ?? (rawProfiles ? JSON.parse(rawProfiles) : []),
      sessions: data.sessions ?? (rawSessions ? JSON.parse(rawSessions) : []),
      records: data.records ?? (rawRecords ? JSON.parse(rawRecords) : []),
    };

    await fetch('/api/db', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Offline fallback
  }
};

// ==========================================
// SUPABASE AUTH HELPERS
// ==========================================
export const apiHasAdmin = async (): Promise<boolean> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase.rpc('has_admin_account');
    if (!error && typeof data === 'boolean') {
      return data;
    }
    return true; // Fail closed when uncertain in cloud mode
  }

  const profiles = await apiGetProfiles();
  return profiles.some((p) => p.role === 'admin');
};

export const apiGetAuthenticatedProfile = async (): Promise<UserProfile | null> => {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  // Verify JWT via getClaims() first, falling back to getUser()
  let userId: string | null = null;
  const { data: claimsData, error: claimsErr } = await supabase.auth.getClaims();
  if (!claimsErr && claimsData?.claims?.sub) {
    userId = claimsData.claims.sub;
  } else {
    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (!userErr && userData?.user?.id) {
      userId = userData.user.id;
    }
  }

  if (!userId) return null;

  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (profileErr || !profile) {
    return null;
  }

  return profile as UserProfile;
};

export const apiAuthLogin = async (
  username: string,
  password_plain: string
): Promise<{ success: boolean; message?: string; profile?: UserProfile }> => {
  const supabase = getSupabaseClient();

  if (supabase) {
    const email = usernameToAuthEmail(username);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: password_plain.trim(),
    });

    if (error || !data.user) {
      return {
        success: false,
        message: error?.message === 'Invalid login credentials'
          ? 'Invalid username or password. Please check with your Coach.'
          : error?.message || 'Sign in failed.',
      };
    }

    const { data: profile, error: profileErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileErr || !profile) {
      await supabase.auth.signOut();
      return { success: false, message: 'Profile record not found for this account.' };
    }

    if (!profile.is_active) {
      await supabase.auth.signOut();
      return { success: false, message: 'This account has been deactivated.' };
    }

    return { success: true, profile: profile as UserProfile };
  }

  // Local / Demo DB Mode fallback
  const profiles = await apiGetProfiles();
  const found = profiles.find(
    (p) => p.username.toLowerCase().trim() === username.toLowerCase().trim()
  );

  if (!found) {
    return { success: false, message: 'User not found. Please verify with Coach.' };
  }

  if (found.password_plain && found.password_plain !== password_plain.trim()) {
    return { success: false, message: 'Invalid password. Check with your Coach.' };
  }

  if (!found.is_active) {
    return { success: false, message: 'Account is deactivated.' };
  }

  return { success: true, profile: found };
};

export const apiAuthLogout = async (): Promise<void> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
};

// ==========================================
// PROFILES API
// ==========================================
export const apiGetProfiles = async (): Promise<UserProfile[]> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('jersey_number', { ascending: true });
    if (!error && data) return data as UserProfile[];
    return [];
  }

  const serverData = await fetchServerDb();
  if (serverData) return serverData.profiles;

  const raw = localStorage.getItem(STORAGE_PROFILES_KEY);
  return raw ? JSON.parse(raw) : [];
};

export const apiCreateProfile = async (
  profile: Omit<UserProfile, 'id' | 'created_at'>
): Promise<UserProfile> => {
  const supabase = getSupabaseClient();

  if (supabase) {
    const { data, error } = await supabase.functions.invoke('admin-users', {
      body: { action: 'create', profile },
    });

    if (error) {
      throw new Error(error.message || 'Failed to create user in Supabase Auth');
    }
    if (data?.error) {
      throw new Error(data.error);
    }
    if (!data?.profile) {
      throw new Error('Unexpected response from admin-users function');
    }
    return data.profile as UserProfile;
  }

  const newProfile: UserProfile = {
    ...profile,
    id: generateUuid(),
    created_at: new Date().toISOString(),
    is_active: true,
  };

  const profiles = await apiGetProfiles();
  const updated = [...profiles, newProfile];
  localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(updated));
  await pushServerDb({ profiles: updated });

  return newProfile;
};

export const apiRegisterAdmin = async (adminData: {
  full_name: string;
  username: string;
  password_plain: string;
  phone?: string;
}): Promise<{ success: boolean; message?: string; profile?: UserProfile }> => {
  const supabase = getSupabaseClient();

  if (supabase) {
    const hasAdmin = await apiHasAdmin();
    if (hasAdmin) {
      return {
        success: false,
        message: 'Admin account already exists. Only logged-in Admins can create new user or admin accounts.',
      };
    }

    const { data, error } = await supabase.functions.invoke('bootstrap-admin', {
      body: {
        full_name: adminData.full_name.trim(),
        username: adminData.username.trim().toLowerCase(),
        password_plain: adminData.password_plain.trim(),
        phone: adminData.phone?.trim() || '',
      },
    });

    if (error) {
      return { success: false, message: error.message || 'Failed to register Master Admin.' };
    }
    if (data?.error) {
      return { success: false, message: data.error };
    }

    // Sign in immediately with the newly created Supabase Auth credentials
    const loginRes = await apiAuthLogin(adminData.username.trim().toLowerCase(), adminData.password_plain.trim());
    if (!loginRes.success || !loginRes.profile) {
      return { success: false, message: loginRes.message || 'Admin created, please sign in.' };
    }

    return { success: true, profile: loginRes.profile };
  }

  // Local Mode
  const profiles = await apiGetProfiles();
  const hasAdmin = profiles.some((p) => p.role === 'admin');
  if (hasAdmin) {
    return {
      success: false,
      message: 'Admin account already exists. Only logged-in Admins can create new user or admin accounts.',
    };
  }
  const existing = profiles.find((p) => p.username.toLowerCase() === adminData.username.toLowerCase().trim());
  if (existing) {
    return { success: false, message: 'This username is already taken. Please choose another username.' };
  }

  const newAdmin: UserProfile = {
    id: generateUuid(),
    username: adminData.username.toLowerCase().trim(),
    password_plain: adminData.password_plain.trim(),
    full_name: adminData.full_name.trim(),
    role: 'admin',
    jersey_number: 0,
    position: 'Coach',
    phone: adminData.phone || '',
    is_active: true,
    created_at: new Date().toISOString(),
  };

  const updatedList = [...profiles, newAdmin];
  localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(updatedList));
  await pushServerDb({ profiles: updatedList });

  return { success: true, profile: newAdmin };
};

export const apiUpdateProfile = async (
  id: string,
  updates: Partial<UserProfile>
): Promise<UserProfile | null> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase.functions.invoke('admin-users', {
      body: { action: 'update', id, updates },
    });
    if (error) throw new Error(error.message);
    if (data?.error) throw new Error(data.error);
    return (data?.profile as UserProfile) ?? null;
  }

  const profiles = await apiGetProfiles();
  const index = profiles.findIndex((p) => p.id === id);
  if (index !== -1) {
    profiles[index] = { ...profiles[index], ...updates };
    localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(profiles));
    await pushServerDb({ profiles });
    return profiles[index];
  }
  return null;
};

export const apiDeleteProfile = async (id: string): Promise<boolean> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase.functions.invoke('admin-users', {
      body: { action: 'delete', id },
    });
    if (error) throw new Error(error.message);
    if (data?.error) throw new Error(data.error);
    return true;
  }

  const profiles = await apiGetProfiles();
  const updated = profiles.filter((p) => p.id !== id);
  localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(updated));
  await pushServerDb({ profiles: updated });
  return true;
};

// ==========================================
// ATTENDANCE SESSIONS API
// ==========================================
export const apiGetSessions = async (): Promise<AttendanceSession[]> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('attendance_sessions')
      .select('*')
      .order('session_date', { ascending: false });
    if (!error && data) return data as AttendanceSession[];
    return [];
  }

  const serverData = await fetchServerDb();
  if (serverData) return serverData.sessions;

  const raw = localStorage.getItem(STORAGE_SESSIONS_KEY);
  return raw ? JSON.parse(raw) : [];
};

export const apiCreateSession = async (
  session: Omit<AttendanceSession, 'id' | 'created_at'>
): Promise<AttendanceSession> => {
  const safeCreatedBy = session.created_by && UUID_REGEX.test(session.created_by) ? session.created_by : undefined;
  const newSession: AttendanceSession = {
    ...session,
    created_by: safeCreatedBy,
    id: generateUuid(),
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('attendance_sessions')
      .insert([newSession])
      .select()
      .single();
    if (error) throw new Error(error.message);
    if (data) return data as AttendanceSession;
  }

  const sessions = await apiGetSessions();
  const updated = [newSession, ...sessions];
  localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(updated));
  await pushServerDb({ sessions: updated });

  return newSession;
};

export const apiToggleSessionStatus = async (
  id: string,
  is_active: boolean
): Promise<AttendanceSession | null> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('attendance_sessions')
      .update({ is_active })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    if (data) return data as AttendanceSession;
  }

  const sessions = await apiGetSessions();
  const index = sessions.findIndex((s) => s.id === id);
  if (index !== -1) {
    sessions[index] = { ...sessions[index], is_active };
    localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(sessions));
    await pushServerDb({ sessions });
    return sessions[index];
  }
  return null;
};

// ==========================================
// ATTENDANCE RECORDS API
// ==========================================
export const apiGetRecords = async (): Promise<AttendanceRecord[]> => {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('attendance_records')
      .select('*')
      .order('marked_at', { ascending: false });
    if (!error && data) return data as AttendanceRecord[];
    return [];
  }

  const serverData = await fetchServerDb();
  if (serverData) return serverData.records;

  const raw = localStorage.getItem(STORAGE_RECORDS_KEY);
  return raw ? JSON.parse(raw) : [];
};

// Player marks attendance via OTP verification
export const apiMarkAttendanceWithOtp = async (
  sessionId: string,
  playerId: string,
  enteredOtp: string
): Promise<{ success: boolean; message: string; record?: AttendanceRecord }> => {
  const sessions = await apiGetSessions();
  const session = sessions.find((s) => s.id === sessionId);

  if (!session) {
    return { success: false, message: 'Session not found.' };
  }

  if (!session.is_active) {
    return { success: false, message: 'This attendance session is currently marked closed by Coach.' };
  }

  const now = new Date();
  const expiry = new Date(session.expires_at);
  if (!session.is_active && now > expiry) {
    return { success: false, message: 'Session OTP has expired! Please ask Coach for a fresh OTP.' };
  }

  if (session.otp.trim() !== enteredOtp.trim()) {
    return { success: false, message: 'Invalid OTP! Please check the 6-digit code provided by Coach.' };
  }

  const records = await apiGetRecords();
  const existing = records.find((r) => r.session_id === sessionId && r.player_id === playerId);
  if (existing && existing.status === 'present') {
    return { success: false, message: 'You have already checked into this session!' };
  }

  const newRecord: AttendanceRecord = {
    id: existing ? existing.id : generateUuid(),
    session_id: sessionId,
    player_id: playerId,
    status: 'present',
    marked_at: new Date().toISOString(),
    otp_entered: enteredOtp.trim(),
    is_verified: true,
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase
      .from('attendance_records')
      .upsert([newRecord], { onConflict: 'session_id,player_id' });
    if (error) {
      return { success: false, message: `Database error: ${error.message}` };
    }
    return { success: true, message: 'Attendance marked successfully! Spike hard today! 🏐', record: newRecord };
  }

  const updatedRecords = existing
    ? records.map((r) => (r.id === existing.id ? newRecord : r))
    : [newRecord, ...records];
  localStorage.setItem(STORAGE_RECORDS_KEY, JSON.stringify(updatedRecords));
  await pushServerDb({ records: updatedRecords });

  return { success: true, message: 'Attendance marked successfully! Spike hard today! 🏐', record: newRecord };
};

// Admin manually marks/modifies attendance
export const apiAdminUpdateRecord = async (
  sessionId: string,
  playerId: string,
  status: 'present' | 'absent' | 'excused'
): Promise<AttendanceRecord> => {
  const records = await apiGetRecords();
  const existing = records.find((r) => r.session_id === sessionId && r.player_id === playerId);

  const timestamp = status === 'present' ? (existing?.marked_at || new Date().toISOString()) : new Date().toISOString();
  const updatedRecord: AttendanceRecord = {
    id: existing ? existing.id : generateUuid(),
    session_id: sessionId,
    player_id: playerId,
    status,
    marked_at: timestamp,
    is_verified: status === 'present',
    otp_entered: existing?.otp_entered || 'ADMIN_OVERRIDE',
  };

  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase
      .from('attendance_records')
      .upsert([updatedRecord], { onConflict: 'session_id,player_id' });
    if (error) {
      throw new Error(error.message);
    }
    return updatedRecord;
  }

  const updatedRecords = existing
    ? records.map((r) => (r.id === existing.id ? updatedRecord : r))
    : [updatedRecord, ...records];
  localStorage.setItem(STORAGE_RECORDS_KEY, JSON.stringify(updatedRecords));
  await pushServerDb({ records: updatedRecords });

  return updatedRecord;
};

// ==========================================
// ATTENDANCE STATS CALCULATION
// ==========================================
export const calculatePlayerSummary = (
  playerId: string,
  sessions: AttendanceSession[],
  records: AttendanceRecord[]
): PlayerAttendanceSummary => {
  const totalSessions = sessions.length;
  if (totalSessions === 0) {
    return {
      player_id: playerId,
      total_sessions: 0,
      attended_sessions: 0,
      excused_sessions: 0,
      percentage: 100,
      current_streak: 0,
      eligibility_status: 'ELITE',
    };
  }

  const playerRecords = records.filter((r) => r.player_id === playerId);
  const attendedCount = playerRecords.filter((r) => r.status === 'present').length;
  const excusedCount = playerRecords.filter((r) => r.status === 'excused').length;

  const percentage = Math.round((attendedCount / totalSessions) * 100);

  const sortedSessions = [...sessions].sort(
    (a, b) => new Date(b.session_date).getTime() - new Date(a.session_date).getTime()
  );
  let streak = 0;
  for (const s of sortedSessions) {
    const rec = records.find((r) => r.session_id === s.id && r.player_id === playerId);
    if (rec && rec.status === 'present') {
      streak += 1;
    } else {
      break;
    }
  }

  let eligibilityStatus: PlayerAttendanceSummary['eligibility_status'] = 'CRITICAL';
  if (percentage >= 85) eligibilityStatus = 'ELITE';
  else if (percentage >= 75) eligibilityStatus = 'ELIGIBLE';
  else if (percentage >= 60) eligibilityStatus = 'WARNING';

  return {
    player_id: playerId,
    total_sessions: totalSessions,
    attended_sessions: attendedCount,
    excused_sessions: excusedCount,
    percentage,
    current_streak: streak,
    eligibility_status: eligibilityStatus,
  };
};

// Generate 6-digit numeric OTP
export const generateOtp = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};
