-- ==============================================================================
-- BITVOLLEY - SUPABASE DATABASE SCHEMA, AUTH RLS & GRANTS
-- ==============================================================================
-- Instructions:
-- 1. Open your Supabase Project Dashboard (https://supabase.com/dashboard)
-- 2. Go to the "SQL Editor" in the left menu.
-- 3. Click "New Query", paste this entire script, and click "Run".
-- ==============================================================================

-- 1. ENABLE EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CREATE PROFILES TABLE (Linked to Supabase Auth users when created via Edge Functions)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username TEXT UNIQUE NOT NULL,
    password_plain TEXT NOT NULL, -- Stored for Admin credential distribution
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'player')),
    jersey_number INTEGER CHECK (jersey_number >= 0 AND jersey_number <= 99),
    position TEXT NOT NULL CHECK (position IN ('Setter', 'Outside Hitter', 'Opposite Hitter', 'Middle Blocker', 'Libero', 'Defensive Specialist', 'Coach')),
    phone TEXT,
    height_cm NUMERIC,
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CREATE ATTENDANCE SESSIONS TABLE
CREATE TABLE IF NOT EXISTS public.attendance_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    session_date DATE NOT NULL DEFAULT CURRENT_DATE,
    session_time TEXT,
    session_type TEXT NOT NULL CHECK (session_type IN ('Practice', 'Match', 'Conditioning', 'Tactics')),
    otp VARCHAR(6) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. CREATE ATTENDANCE RECORDS TABLE
CREATE TABLE IF NOT EXISTS public.attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.attendance_sessions(id) ON DELETE CASCADE,
    player_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'excused')) DEFAULT 'present',
    marked_at TIMESTAMPTZ DEFAULT NOW(),
    otp_entered VARCHAR(6),
    is_verified BOOLEAN DEFAULT TRUE,
    CONSTRAINT unique_player_session UNIQUE (session_id, player_id)
);

-- 5. INDEXES FOR HIGH-SPEED QUERIES & RLS
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON public.attendance_sessions(session_date DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_active ON public.attendance_sessions(is_active);
CREATE INDEX IF NOT EXISTS idx_attendance_player ON public.attendance_records(player_id);
CREATE INDEX IF NOT EXISTS idx_attendance_session ON public.attendance_records(session_id);

-- 6. SAFE RPC TO CHECK IF AN ADMIN EXISTS WITHOUT EXPOSING PROFILES TO ANON
CREATE OR REPLACE FUNCTION public.has_admin_account()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.has_admin_account() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_admin_account() TO anon, authenticated;

-- 7. EXPLICIT DATA API GRANTS (Required on modern Supabase projects)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
REVOKE ALL ON public.profiles FROM anon;
REVOKE ALL ON public.attendance_sessions FROM anon;
REVOKE ALL ON public.attendance_records FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance_records TO authenticated;

-- 8. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;

-- Drop old permissive policies if migrating an existing project
DROP POLICY IF EXISTS "Allow read profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow insert/update profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow read sessions" ON public.attendance_sessions;
DROP POLICY IF EXISTS "Allow insert/update sessions" ON public.attendance_sessions;
DROP POLICY IF EXISTS "Allow read records" ON public.attendance_records;
DROP POLICY IF EXISTS "Allow insert/update records" ON public.attendance_records;

-- 9. ROLE-BASED RLS POLICIES (Uses app_metadata role — never user_metadata)
-- PROFILES
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    (select auth.uid()) = id
    OR ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "profiles_insert_admin_only" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "profiles_update_admin_only" ON public.profiles
  FOR UPDATE TO authenticated
  USING (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "profiles_delete_admin_only" ON public.profiles
  FOR DELETE TO authenticated
  USING (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

-- ATTENDANCE SESSIONS
CREATE POLICY "sessions_select_authenticated" ON public.attendance_sessions
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "sessions_insert_admin_only" ON public.attendance_sessions
  FOR INSERT TO authenticated
  WITH CHECK (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "sessions_update_admin_only" ON public.attendance_sessions
  FOR UPDATE TO authenticated
  USING (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "sessions_delete_admin_only" ON public.attendance_sessions
  FOR DELETE TO authenticated
  USING (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

-- ATTENDANCE RECORDS
CREATE POLICY "records_select_own_or_admin" ON public.attendance_records
  FOR SELECT TO authenticated
  USING (
    (select auth.uid()) = player_id
    OR ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "records_insert_own_or_admin" ON public.attendance_records
  FOR INSERT TO authenticated
  WITH CHECK (
    (select auth.uid()) = player_id
    OR ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "records_update_own_or_admin" ON public.attendance_records
  FOR UPDATE TO authenticated
  USING (
    (select auth.uid()) = player_id
    OR ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    (select auth.uid()) = player_id
    OR ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "records_delete_admin_only" ON public.attendance_records
  FOR DELETE TO authenticated
  USING (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );
