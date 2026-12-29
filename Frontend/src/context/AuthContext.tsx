import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { MOCK_CURRENT_USER } from '../data/mockData';
import {
  authService,
  clearStoredAuth,
  getStoredAuthUser,
  LoginPayload,
  RegisterPayload,
} from '../services/authService';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<boolean>;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode; initialUser?: User | null }> = ({
  children,
  initialUser,
}) => {
  const [user, setUser] = useState<User | null>(() => {
    if (initialUser !== undefined) return initialUser;
    const token = localStorage.getItem('hamotech_auth_token');
    const storedUser = getStoredAuthUser();
    if (token && storedUser) return storedUser;
    const activeRole = localStorage.getItem('hamotech_active_role');
    if (activeRole) {
      return { ...MOCK_CURRENT_USER, role: activeRole as UserRole };
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Verify stored session token with backend on mount
  useEffect(() => {
    if (initialUser !== undefined) return;
    const token = localStorage.getItem('hamotech_auth_token');
    if (!token) return;

    let cancelled = false;
    authService
      .getMe()
      .then((verifiedUser) => {
        if (!cancelled) {
          setUser(verifiedUser);
        }
      })
      .catch((err: any) => {
        if (!cancelled && err?.response?.status === 401) {
          clearStoredAuth();
          setUser(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [initialUser]);

  // Keep user state synchronized across browser tabs when localStorage auth changes
  useEffect(() => {
    if (initialUser !== undefined) return;
    const handleStorage = (e: StorageEvent) => {
      if (e.key !== 'hamotech_auth_token' && e.key !== 'hamotech_auth_user' && e.key !== null) {
        return;
      }
      const nextToken = localStorage.getItem('hamotech_auth_token');
      const nextUser = getStoredAuthUser();
      if (!nextToken || !nextUser) {
        setUser(null);
      } else {
        setUser(nextUser);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [initialUser]);

  const login = async (payload: LoginPayload): Promise<User> => {
    setIsLoading(true);
    try {
      const { user: loggedInUser } = await authService.login(payload);
      setUser(loggedInUser);
      return loggedInUser;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: RegisterPayload): Promise<User> => {
    setIsLoading(true);
    try {
      const { user: registeredUser } = await authService.register(payload);
      return registeredUser;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<boolean> => {
    await authService.logout();
    setUser(null);
    return true;
  };

  const updateUser = (updates: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      localStorage.setItem('hamotech_auth_user', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || 'student',
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    return {
      user: null,
      role: 'student' as UserRole,
      isAuthenticated: false,
      isLoading: false,
      login: async () => {
        throw new Error('No AuthProvider');
      },
      register: async () => {
        throw new Error('No AuthProvider');
      },
      logout: async () => false,
      updateUser: () => {},
    };
  }
  return context;
};
