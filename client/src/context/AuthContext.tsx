import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types';
import { authService } from '../services/authService';
import { invalidateClientCache } from '../utils/clientCache';

const USER_STORAGE_KEY = 'kodexi_user';

function readCachedUser(): User | null {
  try {
    const token = localStorage.getItem('kodexi_token');
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!token || !raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

function writeCachedUser(user: User | null): void {
  try {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  verifyRegisterOtp: (email: string, code: string, password: string, name?: string) => Promise<User>;
  loginWithGoogle: (credential: string) => Promise<User>;
  applyAuthSession: (token: string, nextUser: User) => void;
  updateUserLocal: (nextUser: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialUser = readCachedUser();
  const [user, setUser] = useState<User | null>(initialUser);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('kodexi_token') && !initialUser));

  useEffect(() => {
    const token = localStorage.getItem('kodexi_token');
    if (!token) {
      writeCachedUser(null);
      setLoading(false);
      return;
    }
    authService
      .getMe()
      .then((res) => {
        setUser(res);
        writeCachedUser(res);
      })
      .catch(() => {
        localStorage.removeItem('kodexi_token');
        writeCachedUser(null);
        setUser(null);
        invalidateClientCache(['admin:']);
      })
      .finally(() => setLoading(false));
  }, []);

  const applyAuthSession = (token: string, nextUser: User) => {
    localStorage.setItem('kodexi_token', token);
    writeCachedUser(nextUser);
    setUser(nextUser);
  };

  const updateUserLocal = (nextUser: User) => {
    writeCachedUser(nextUser);
    setUser(nextUser);
  };

  const login = async (email: string, password: string) => {
    const res = await authService.login(email, password);
    applyAuthSession(res.token, res.user);
    return res.user;
  };

  const verifyRegisterOtp = async (email: string, code: string, password: string, name?: string) => {
    const res = await authService.verifyRegisterOtp(email, code, password, name);
    applyAuthSession(res.token, res.user);
    return res.user;
  };

  const loginWithGoogle = async (credential: string) => {
    const res = await authService.loginWithGoogle(credential);
    applyAuthSession(res.token, res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('kodexi_token');
    writeCachedUser(null);
    invalidateClientCache(['admin:']);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        verifyRegisterOtp,
        loginWithGoogle,
        applyAuthSession,
        updateUserLocal,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
