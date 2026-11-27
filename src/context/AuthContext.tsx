import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authService, AuthUser, RegisterInput, UnauthorizedError } from '../services/auth';
import { recordAuthAuditEvent } from '../services/api';
import { stopAllActiveOrderStreams } from '../hooks/useOrderStream';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  authNotice: string | null;
  clearAuthNotice: () => void;
  login: (email: string, password: string) => Promise<AuthUser>;
  loginWithGoogle: (credential: string) => Promise<AuthUser>;
  register: (input: RegisterInput) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
  onSessionExpired?: () => void;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({
  children,
  onSessionExpired,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Ensure no role or token is ever stored in localStorage
  useEffect(() => {
    try {
      localStorage.removeItem('role');
      localStorage.removeItem('token');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_role');
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // On page load, call authService.me() to fetch { email, role }
  useEffect(() => {
    let mounted = true;

    const verifySession = async () => {
      setIsLoading(true);
      try {
        const currentUser = await authService.me();
        if (mounted) {
          setUser(currentUser);
        }
      } catch (err) {
        if (mounted) {
          setUser(null);
          if (err instanceof UnauthorizedError) {
            setAuthNotice(err.message);
            onSessionExpired?.();
          }
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    verifySession();

    return () => {
      mounted = false;
    };
  }, [onSessionExpired]);

  // Listen for 401 session expiration events from any API call
  useEffect(() => {
    const unsubscribe = authService.onUnauthorized((reason) => {
      stopAllActiveOrderStreams();
      setUser(null);
      setAuthNotice(reason || 'Phiên đăng nhập đã hết hạn (401). Vui lòng đăng nhập lại.');
      onSessionExpired?.();
    });

    return unsubscribe;
  }, [onSessionExpired]);

  const login = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    // Stop any existing stream and clean up prior state before establishing new session
    stopAllActiveOrderStreams();
    setAuthNotice(null);

    const loggedInUser = await authService.login(email, password);
    setUser(loggedInUser);
    if (loggedInUser.role === 'admin') {
      recordAuthAuditEvent('login', loggedInUser.email, loggedInUser.name);
    }
    return loggedInUser;
  }, []);

  const loginWithGoogle = useCallback(async (credential: string): Promise<AuthUser> => {
    stopAllActiveOrderStreams();
    setAuthNotice(null);

    const loggedInUser = await authService.loginWithGoogle(credential);
    setUser(loggedInUser);
    if (loggedInUser.role === 'admin') {
      recordAuthAuditEvent('login', loggedInUser.email, loggedInUser.name);
    }
    return loggedInUser;
  }, []);

  const register = useCallback(async (input: RegisterInput): Promise<AuthUser> => {
    stopAllActiveOrderStreams();
    setAuthNotice(null);

    const registeredUser = await authService.register(input);
    setUser(registeredUser);
    return registeredUser;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    // Stop active streams and clean up state immediately
    stopAllActiveOrderStreams();
    setAuthNotice(null);
    if (user?.role === 'admin') {
      recordAuthAuditEvent('logout', user.email, user.name);
    }
    await authService.logout();
    setUser(null);
  }, [user]);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      authNotice,
      clearAuthNotice,
      login,
      loginWithGoogle,
      register,
      logout,
    }),
    [user, isLoading, authNotice, clearAuthNotice, login, loginWithGoogle, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
