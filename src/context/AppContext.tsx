import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type {
  UserProfile,
  AttendanceSession,
  AttendanceRecord,
  PlayerAttendanceSummary,
  AppConfig,
} from '../types';
import {
  apiGetProfiles,
  apiCreateProfile,
  apiUpdateProfile,
  apiDeleteProfile,
  apiGetSessions,
  apiCreateSession,
  apiToggleSessionStatus,
  apiGetRecords,
  apiMarkAttendanceWithOtp,
  apiAdminUpdateRecord,
  apiHasAdmin,
  calculatePlayerSummary,
  getStoredConfig,
  saveConfig,
  getSupabaseClient,
} from '../lib/supabase';
import { useAuth } from './AuthContext';

interface AppContextType {
  profiles: UserProfile[];
  sessions: AttendanceSession[];
  records: AttendanceRecord[];
  activeSession: AttendanceSession | null;
  hasAdmin: boolean;
  config: AppConfig;
  isLoading: boolean;
  refreshData: () => Promise<void>;
  createPlayer: (
    playerData: Omit<UserProfile, 'id' | 'created_at' | 'role' | 'is_active'>
  ) => Promise<UserProfile>;
  createUserAccount: (
    userData: Omit<UserProfile, 'id' | 'created_at' | 'is_active'>
  ) => Promise<UserProfile>;
  updatePlayer: (id: string, updates: Partial<UserProfile>) => Promise<UserProfile | null>;
  deletePlayer: (id: string) => Promise<boolean>;
  createNewSession: (
    sessionData: Omit<AttendanceSession, 'id' | 'created_at'>
  ) => Promise<AttendanceSession>;
  toggleSession: (id: string, is_active: boolean) => Promise<void>;
  markAttendance: (
    sessionId: string,
    playerId: string,
    otp: string
  ) => Promise<{ success: boolean; message: string }>;
  adminSetAttendance: (
    sessionId: string,
    playerId: string,
    status: 'present' | 'absent' | 'excused'
  ) => Promise<void>;
  getPlayerSummary: (playerId: string) => PlayerAttendanceSummary;
  updateConfig: (newConfig: AppConfig) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, refreshUser } = useAuth();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [hasAdmin, setHasAdmin] = useState<boolean>(true);
  const [config, setConfig] = useState<AppConfig>(getStoredConfig());
  const [isLoading, setIsLoading] = useState(true);

  const loadAllData = useCallback(async () => {
    setIsLoading(true);
    try {
      const supabase = getSupabaseClient();
      const adminExists = await apiHasAdmin();
      setHasAdmin(adminExists);

      // In live Supabase mode, protected tables require an authenticated session
      if (supabase && !currentUser) {
        setProfiles([]);
        setSessions([]);
        setRecords([]);
        setIsLoading(false);
        return;
      }

      const [fetchedProfiles, fetchedSessions, fetchedRecords] = await Promise.all([
        apiGetProfiles(),
        apiGetSessions(),
        apiGetRecords(),
      ]);
      setProfiles(fetchedProfiles);
      setSessions(fetchedSessions);
      setRecords(fetchedRecords);
      if (fetchedProfiles.some((p) => p.role === 'admin')) {
        setHasAdmin(true);
      }
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadAllData();
  }, [loadAllData]);

  // Determine currently active session (prioritizing sessions marked is_active)
  const activeSession =
    sessions.find((s) => s.is_active) || (sessions.length > 0 ? sessions[0] : null);

  const createPlayer = async (
    playerData: Omit<UserProfile, 'id' | 'created_at' | 'role' | 'is_active'>
  ): Promise<UserProfile> => {
    const created = await apiCreateProfile({
      ...playerData,
      role: 'player',
      is_active: true,
    });
    await loadAllData();
    return created;
  };

  const createUserAccount = async (
    userData: Omit<UserProfile, 'id' | 'created_at' | 'is_active'>
  ): Promise<UserProfile> => {
    const created = await apiCreateProfile({
      ...userData,
      is_active: true,
    });
    await loadAllData();
    return created;
  };

  const updatePlayer = async (
    id: string,
    updates: Partial<UserProfile>
  ): Promise<UserProfile | null> => {
    const updated = await apiUpdateProfile(id, updates);
    await loadAllData();
    return updated;
  };

  const deletePlayer = async (id: string): Promise<boolean> => {
    const success = await apiDeleteProfile(id);
    await loadAllData();
    return success;
  };

  const createNewSession = async (
    sessionData: Omit<AttendanceSession, 'id' | 'created_at'>
  ): Promise<AttendanceSession> => {
    const created = await apiCreateSession(sessionData);
    await loadAllData();
    return created;
  };

  const toggleSession = async (id: string, is_active: boolean) => {
    await apiToggleSessionStatus(id, is_active);
    await loadAllData();
  };

  const markAttendance = async (sessionId: string, playerId: string, otp: string) => {
    const res = await apiMarkAttendanceWithOtp(sessionId, playerId, otp);
    if (res.success) {
      await loadAllData();
    }
    return res;
  };

  const adminSetAttendance = async (
    sessionId: string,
    playerId: string,
    status: 'present' | 'absent' | 'excused'
  ) => {
    await apiAdminUpdateRecord(sessionId, playerId, status);
    await loadAllData();
  };

  const getPlayerSummary = (playerId: string): PlayerAttendanceSummary => {
    return calculatePlayerSummary(playerId, sessions, records);
  };

  const updateConfig = (newConfig: AppConfig) => {
    saveConfig(newConfig);
    setConfig(newConfig);
    void refreshUser();
    void loadAllData();
  };

  return (
    <AppContext.Provider
      value={{
        profiles,
        sessions,
        records,
        activeSession,
        hasAdmin,
        config,
        isLoading,
        refreshData: loadAllData,
        createPlayer,
        createUserAccount,
        updatePlayer,
        deletePlayer,
        createNewSession,
        toggleSession,
        markAttendance,
        adminSetAttendance,
        getPlayerSummary,
        updateConfig,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
