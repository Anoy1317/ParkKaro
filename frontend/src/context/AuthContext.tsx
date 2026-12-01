import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole } from '../types/user';
import { authApi, RegisterPayload } from '../api/auth';
import { AUTH_USER_KEY, AUTH_TOKEN_KEY } from '../api/client';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  token: string | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function getHomeRouteForRole(role: UserRole): string {
  if (role === 'HOST') return '/host/dashboard';
  if (role === 'ADMIN') return '/admin/dashboard';
  return '/driver/dashboard';
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => {
    const saved = localStorage.getItem(AUTH_TOKEN_KEY);
    // Clear obsolete demo tokens from previous builds
    if (!saved || saved.startsWith('mock_cognito_jwt_')) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      return null;
    }
    return saved;
  });

  const [user, setUser] = useState<User | null>(() => {
    const savedToken = localStorage.getItem(AUTH_TOKEN_KEY);
    const savedUser = localStorage.getItem(AUTH_USER_KEY);
    if (!savedToken || savedToken.startsWith('mock_cognito_jwt_') || !savedUser) {
      return null;
    }
    try {
      return JSON.parse(savedUser) as User;
    } catch {
      return null;
    }
  });

  const [authLoading, setAuthLoading] = useState<boolean>(Boolean(token));

  const clearSession = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }, []);

  // Verify stored JWT on app load
  useEffect(() => {
    if (!token) {
      setAuthLoading(false);
      return;
    }
    let active = true;
    authApi
      .me()
      .then((freshUser) => {
        if (!active) return;
        setUser(freshUser);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(freshUser));
      })
      .catch(() => {
        if (!active) return;
        clearSession();
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, clearSession]);

  // Listen for 401 session expiration events from ApiClient
  useEffect(() => {
    const onUnauthorized = () => clearSession();
    window.addEventListener('parkkaro:unauthorized', onUnauthorized);
    return () => window.removeEventListener('parkkaro:unauthorized', onUnauthorized);
  }, [clearSession]);

  const login = async (email: string, password: string): Promise<User> => {
    const result = await authApi.login({ email, password });
    localStorage.setItem(AUTH_TOKEN_KEY, result.token);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.user));
    setToken(result.token);
    setUser(result.user);
    return result.user;
  };

  const register = async (payload: RegisterPayload): Promise<User> => {
    const result = await authApi.register(payload);
    localStorage.setItem(AUTH_TOKEN_KEY, result.token);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.user));
    setToken(result.token);
    setUser(result.user);
    return result.user;
  };

  const logout = async (): Promise<void> => {
    await authApi.logout();
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        token,
        isAuthenticated: Boolean(user && token),
        authLoading,
        login,
        register,
        logout
      }}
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