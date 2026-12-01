import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { UserProfile } from '../types';
import {
  getSupabaseClient,
  apiAuthLogin,
  apiAuthLogout,
  apiGetAuthenticatedProfile,
  apiGetProfiles,
  apiRegisterAdmin,
} from '../lib/supabase';

interface AuthContextType {
  currentUser: UserProfile | null;
  isLoading: boolean;
  isSupabaseAuth: boolean;
  login: (username: string, password_plain: string) => Promise<{ success: boolean; message?: string }>;
  registerAdmin: (adminData: {
    full_name: string;
    username: string;
    password_plain: string;
    phone?: string;
  }) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const AUTH_USER_KEY = 'volleyball_auth_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSupabaseAuth, setIsSupabaseAuth] = useState(Boolean(getSupabaseClient()));

  const syncAuthSession = useCallback(async () => {
    const supabase = getSupabaseClient();
    setIsSupabaseAuth(Boolean(supabase));

    if (supabase) {
      const profile = await apiGetAuthenticatedProfile();
      if (profile && profile.is_active) {
        setCurrentUser(profile);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(profile));
      } else {
        setCurrentUser(null);
        localStorage.removeItem(AUTH_USER_KEY);
      }
      setIsLoading(false);
      return;
    }

    // Local / Demo DB Mode fallback
    const savedUser = localStorage.getItem(AUTH_USER_KEY);
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser) as UserProfile;
        const profiles = await apiGetProfiles();
        const verified = profiles.find((p) => p.id === parsed.id && p.is_active);
        if (verified) {
          setCurrentUser(verified);
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(verified));
        } else {
          setCurrentUser(null);
          localStorage.removeItem(AUTH_USER_KEY);
        }
      } catch {
        setCurrentUser(null);
        localStorage.removeItem(AUTH_USER_KEY);
      }
    } else {
      setCurrentUser(null);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void syncAuthSession();

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        localStorage.removeItem(AUTH_USER_KEY);
        setIsLoading(false);
        return;
      }
      // Defer async profile fetch outside GoTrue lock callback
      setTimeout(() => {
        void syncAuthSession();
      }, 0);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [syncAuthSession]);

  const login = async (
    username: string,
    password_plain: string
  ): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true);
    const res = await apiAuthLogin(username, password_plain);

    if (!res.success || !res.profile) {
      setIsLoading(false);
      return { success: false, message: res.message || 'Login failed. Check credentials with Coach.' };
    }

    setCurrentUser(res.profile);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(res.profile));
    setIsLoading(false);
    return { success: true };
  };

  const registerAdmin = async (adminData: {
    full_name: string;
    username: string;
    password_plain: string;
    phone?: string;
  }): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true);
    const res = await apiRegisterAdmin(adminData);
    setIsLoading(false);

    if (!res.success || !res.profile) {
      return { success: false, message: res.message || 'Failed to create coach admin account.' };
    }

    setCurrentUser(res.profile);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(res.profile));
    return { success: true };
  };

  const logout = async () => {
    await apiAuthLogout();
    setCurrentUser(null);
    localStorage.removeItem(AUTH_USER_KEY);
  };

  const refreshUser = async () => {
    await syncAuthSession();
  };

  return (
    <AuthContext.Provider
      value={{ currentUser, isLoading, isSupabaseAuth, login, registerAdmin, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
