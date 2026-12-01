export type UserRole = 'admin' | 'player';

export type VolleyballPosition =
  | 'Setter'
  | 'Outside Hitter'
  | 'Opposite Hitter'
  | 'Middle Blocker'
  | 'Libero'
  | 'Defensive Specialist'
  | 'Coach';

export type SessionType = 'Practice' | 'Match' | 'Conditioning' | 'Tactics';

export interface UserProfile {
  id: string;
  username: string; // Used by players to login
  password_plain?: string; // Visible to admin for handing over to player
  full_name: string;
  role: UserRole;
  jersey_number?: number | null;
  position: VolleyballPosition;
  phone?: string;
  height_cm?: number | null;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
}

export interface AttendanceSession {
  id: string;
  title: string;
  session_date: string; // YYYY-MM-DD
  session_time?: string; // HH:mm
  session_type: SessionType;
  otp: string; // 6-digit numeric OTP
  expires_at: string; // ISO string
  is_active: boolean;
  created_by?: string;
  created_at: string;
  notes?: string;
}

export interface AttendanceRecord {
  id: string;
  session_id: string;
  player_id: string;
  status: 'present' | 'absent' | 'excused';
  marked_at: string;
  otp_entered?: string;
  is_verified: boolean;
}

export interface PlayerAttendanceSummary {
  player_id: string;
  total_sessions: number;
  attended_sessions: number;
  excused_sessions: number;
  percentage: number;
  current_streak: number;
  eligibility_status: 'ELITE' | 'ELIGIBLE' | 'WARNING' | 'CRITICAL';
}

export interface AppConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  useLiveSupabase: boolean;
}
