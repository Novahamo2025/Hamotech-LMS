import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { 
  MOCK_CURRENT_USER, 
  MOCK_TRAINER_USER, 
  MOCK_CONTENT_ADMIN_USER, 
  MOCK_LMS_ADMIN_USER 
} from '../data/mockData';
import { authService, LoginPayload, RegisterPayload } from '../services/authService';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  switchRoleDemo: (newRole: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode; initialUser?: User | null }> = ({ children, initialUser }) => {
  const [user, setUser] = useState<User | null>(() => {
    if (initialUser !== undefined) return initialUser;
    return MOCK_CURRENT_USER;
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Restore stored session or default to student
  useEffect(() => {
    if (initialUser !== undefined) return;
    const storedRole = localStorage.getItem('hamotech_active_role') as UserRole;
    if (storedRole) {
      if (storedRole === 'trainer') setUser(MOCK_TRAINER_USER);
      else if (storedRole === 'content_admin') setUser(MOCK_CONTENT_ADMIN_USER);
      else if (storedRole === 'lms_admin') setUser(MOCK_LMS_ADMIN_USER);
      else setUser(MOCK_CURRENT_USER);
    }
  }, [initialUser]);

  const login = async (payload: LoginPayload) => {
    setIsLoading(true);
    try {
      const { user: loggedInUser } = await authService.login(payload);
      setUser(loggedInUser);
      localStorage.setItem('hamotech_active_role', loggedInUser.role);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: RegisterPayload) => {
    setIsLoading(true);
    try {
      const { user: registeredUser } = await authService.register(payload);
      setUser(registeredUser);
      localStorage.setItem('hamotech_active_role', registeredUser.role);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('hamotech_auth_token');
    localStorage.removeItem('hamotech_active_role');
    setUser(null);
  };

  const switchRoleDemo = (newRole: UserRole) => {
    localStorage.setItem('hamotech_active_role', newRole);
    if (newRole === 'trainer') {
      setUser(MOCK_TRAINER_USER);
    } else if (newRole === 'content_admin') {
      setUser(MOCK_CONTENT_ADMIN_USER);
    } else if (newRole === 'lms_admin') {
      setUser(MOCK_LMS_ADMIN_USER);
    } else {
      setUser(MOCK_CURRENT_USER);
    }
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
        switchRoleDemo,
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
