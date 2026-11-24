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
  logout: () => void;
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
    return MOCK_CURRENT_USER;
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
      setUser(registeredUser);
      return registeredUser;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    void authService.logout();
    setUser(null);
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
