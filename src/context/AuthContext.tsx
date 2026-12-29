'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, setOnAuthExpired } from '@/api/client';
import {
  clearStoredAuth,
  loadStoredAuth,
  saveStoredAuth,
  type User,
} from '@/api/auth-storage';
import { extractProblemMessage } from '@/lib/format';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (email: string, password: string, displayName: string) => Promise<User>;
  logout: () => void;
  refreshMe: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    clearStoredAuth();
    setUser(null);
  }, []);

  const refreshMe = useCallback(async () => {
    const stored = loadStoredAuth();
    if (!stored) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const { data, error } = await api.GET('/api/v1/auth/me');
      if (error || !data) {
        clearStoredAuth();
        setUser(null);
      } else {
        const latest = loadStoredAuth();
        if (latest) {
          saveStoredAuth({ ...latest, user: data });
        }
        setUser(data);
      }
    } catch {
      setUser(stored.user);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setOnAuthExpired(() => {
      setUser(null);
    });
    void refreshMe();
  }, [refreshMe]);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    const { data, error } = await api.POST('/api/v1/auth/login', {
      body: { email, password },
    });
    if (error || !data) {
      throw new Error(extractProblemMessage(error, '登入失敗，請確認 Email 與密碼'));
    }
    saveStoredAuth({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      user: data.user,
    });
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(
    async (email: string, password: string, displayName: string): Promise<User> => {
      const { data, error } = await api.POST('/api/v1/auth/register', {
        body: { email, password, displayName },
      });
      if (error || !data) {
        throw new Error(extractProblemMessage(error, '註冊失敗，請檢查輸入資料'));
      }
      saveStoredAuth({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        user: data.user,
      });
      setUser(data.user);
      return data.user;
    },
    [],
  );

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, refreshMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
