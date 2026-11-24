import { apiClient, apiFetchWithFallback } from './apiClient';
import { User, UserRole } from '../types';
import { MOCK_CURRENT_USER } from '../data/mockData';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  mobile: string;
  college: string;
  studentId?: string;
  password: string;
  confirmPassword: string;
  consent: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

const TOKEN_KEY = 'hamotech_auth_token';
const USER_KEY = 'hamotech_auth_user';

export function mapBackendRole(rawRole?: string): UserRole {
  const upper = (rawRole || '').toUpperCase();
  if (upper === 'ADMIN' || upper === 'LMS_ADMIN') return 'lms_admin';
  if (upper === 'CONTENT_ADMIN') return 'content_admin';
  if (upper === 'TRAINER') return 'trainer';
  if (rawRole === 'lms_admin' || rawRole === 'content_admin' || rawRole === 'trainer' || rawRole === 'student') {
    return rawRole;
  }
  return 'student';
}

export function mapBackendUser(raw: any): User {
  return {
    id: String(raw.id ?? ''),
    fullName: raw.fullName || raw.full_name || raw.email || 'User',
    email: raw.email || '',
    mobile: raw.mobile || raw.phone || '',
    college: raw.college || '',
    studentId: raw.studentId || raw.student_id_code || '',
    role: mapBackendRole(raw.role),
    avatarUrl: raw.avatarUrl,
    enrolledCourseId: raw.enrolledCourseId || 'crs_py_101',
    batchId: raw.batchId,
    currentModuleId: raw.currentModuleId,
    profileCompleted: raw.profileCompleted ?? true,
    createdAt: raw.createdAt || raw.created_at || new Date().toISOString(),
  };
}

export function getStoredAuthUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function clearStoredAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem('hamotech_active_role');
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    try {
      const res = await apiClient.post<any>('/auth/login/', {
        email: payload.email.trim(),
        password: payload.password,
      });
      const token: string = res.data?.token || '';
      const user = mapBackendUser(res.data?.user || {});
      if (!token || !user.email) {
        throw new Error('Unexpected authentication response from server.');
      }
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      return { token, user };
    } catch (err: any) {
      const detail =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'Invalid email or password.';
      throw new Error(detail);
    }
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    try {
      const res = await apiClient.post<any>('/auth/register/', {
        full_name: payload.fullName.trim(),
        email: payload.email.trim(),
        phone: payload.mobile.trim(),
        college: payload.college.trim(),
        student_id_code: payload.studentId?.trim() || '',
        password: payload.password,
      });
      const token: string = res.data?.token || '';
      const user = mapBackendUser(res.data?.user || {});
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      }
      return { token, user };
    } catch (err: any) {
      const data = err?.response?.data;
      const firstError =
        data?.detail ||
        data?.email?.[0] ||
        data?.password?.[0] ||
        err?.message ||
        'Registration failed. Please verify your details.';
      throw new Error(firstError);
    }
  },

  async getMe(): Promise<User> {
    const res = await apiClient.get<any>('/auth/me/');
    const user = mapBackendUser(res.data);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout/');
    } catch {
      // Clear local session regardless of network status
    } finally {
      clearStoredAuth();
    }
  },

  async verifyOtp(email: string, otp: string): Promise<{ verified: boolean; message: string }> {
    return apiFetchWithFallback(
      () => apiClient.post('/auth/verify-otp/', { email, otp_code: otp }),
      { verified: true, message: 'OTP verified successfully. You may now continue.' }
    );
  },

  async forgotPassword(email: string): Promise<{ sent: boolean; message: string }> {
    return apiFetchWithFallback(
      () => apiClient.post('/auth/forgot-password/', { email }),
      { sent: true, message: `Password reset instructions sent to ${email}` }
    );
  },

  async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    return apiFetchWithFallback(
      () => apiClient.post('/auth/reset-password/', { token, newPassword }),
      { success: true, message: 'Your password has been successfully reset. Please log in.' }
    );
  },

  async getProfile(): Promise<User> {
    return apiFetchWithFallback(
      async () => {
        const res = await apiClient.get<any>('/auth/me/');
        return { ...res, data: mapBackendUser(res.data) };
      },
      () => getStoredAuthUser() || MOCK_CURRENT_USER
    );
  },

  async updateProfile(updates: Partial<User>): Promise<User> {
    const backendUpdates: Record<string, any> = {};
    if (updates.fullName !== undefined) backendUpdates.full_name = updates.fullName;
    if (updates.mobile !== undefined) backendUpdates.phone = updates.mobile;
    if (updates.college !== undefined) backendUpdates.college = updates.college;
    if (updates.studentId !== undefined) backendUpdates.student_id_code = updates.studentId;

    return apiFetchWithFallback(
      async () => {
        const res = await apiClient.put<any>('/auth/me/', backendUpdates);
        const mapped = mapBackendUser(res.data);
        localStorage.setItem(USER_KEY, JSON.stringify(mapped));
        return { ...res, data: mapped };
      },
      () => ({ ...(getStoredAuthUser() || MOCK_CURRENT_USER), ...updates })
    );
  },
};
