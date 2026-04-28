import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { PublicUser } from '@/types';
import { authService, type RegisterPayload } from '@/services/authService';

interface AuthContextValue {
  user: PublicUser | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => { ok: boolean; message?: string };
  register: (payload: RegisterPayload) => { ok: boolean; message?: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(() => authService.getCurrentUser());

  const login = useCallback((username: string, password: string) => {
    const result = authService.login(username, password);
    if (result.ok && result.user) setUser(result.user);
    return { ok: result.ok, message: result.message };
  }, []);

  const register = useCallback((payload: RegisterPayload) => {
    const result = authService.register(payload);
    if (result.ok && result.user) setUser(result.user);
    return { ok: result.ok, message: result.message };
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAdmin: user?.role === 'admin',
      isAuthenticated: !!user,
      login,
      register,
      logout,
    }),
    [user, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
