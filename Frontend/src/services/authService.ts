import { apiClient, apiFetchWithFallback } from './apiClient';
import { User, UserRole } from '../types';
import { MOCK_CURRENT_USER } from '../data/mockData';
import { isWithinLogoutWindowIST, LOGOUT_WINDOW_DENIED_MESSAGE } from '../utils/logoutWindow';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  mobile: string;
  gender?: string;
  educationLevel?: string;
  customEducation?: string;
  college?: string;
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
  const fallbackId = String(raw.id ?? '15');
  const role = mapBackendRole(raw.role);
  let defaultIdCode = raw.studentId || raw.student_id_code;
  if (!defaultIdCode) {
    if (role === 'lms_admin' || role === 'content_admin') {
      defaultIdCode = `HAMO-ADM-2026-${fallbackId.padStart(3, '0')}`;
    } else if (role === 'trainer') {
      defaultIdCode = `HAMO-TRN-2026-${fallbackId.padStart(3, '0')}`;
    } else {
      defaultIdCode = `HAMO-STD-2026-${fallbackId.padStart(3, '0')}`;
    }
  }

  const defaultAvatar =
    role === 'lms_admin' || role === 'content_admin'
      ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=250&q=80'
      : role === 'trainer'
      ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80'
      : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80';

  const defaultCollege =
    role === 'lms_admin' || role === 'content_admin'
      ? 'Hamotech Administration'
      : role === 'trainer'
      ? 'Hamotech Faculty Dept'
      : 'Hamotech Tech Academy';

  const defaultBatch =
    role === 'lms_admin' || role === 'content_admin'
      ? 'Administration'
      : role === 'trainer'
      ? 'Faculty'
      : 'Batch 2026-A1';

  return {
    id: String(raw.id ?? ''),
    fullName: raw.fullName || raw.full_name || (raw.email ? raw.email.split('@')[0] : 'Test Student'),
    email: raw.email || '',
    mobile: raw.mobile || raw.phone || '+91 98841 66198',
    gender: raw.gender || '',
    educationLevel: raw.educationLevel || raw.education_level || '',
    college: raw.college || defaultCollege,
    studentId: defaultIdCode,
    role,
    avatarUrl: raw.avatarUrl || raw.avatar_url || defaultAvatar,
    enrolledCourseId: raw.enrolledCourseId || '1',
    batchId: raw.batchId || defaultBatch,
    currentModuleId: raw.currentModuleId || '1',
    profileCompleted: raw.profileCompleted ?? true,
    createdAt: raw.createdAt || raw.created_at || new Date().toISOString(),
    streakDays: raw.streakDays ?? raw.streak_days ?? 5,
    batchRank: raw.batchRank ?? raw.batch_rank ?? 3,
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
      const resolvedEducation =
        payload.educationLevel === 'Others' && payload.customEducation?.trim()
          ? `Others (${payload.customEducation.trim()})`
          : payload.educationLevel || '';
      const res = await apiClient.post<any>('/auth/register/', {
        full_name: payload.fullName.trim(),
        email: payload.email.trim(),
        phone: payload.mobile.trim(),
        gender: (payload.gender || '').trim(),
        education_level: resolvedEducation.trim(),
        college: (payload.college || '').trim(),
        student_id_code: payload.studentId?.trim() || '',
        password: payload.password,
      });
      const token: string = res.data?.token || '';
      const user = mapBackendUser(res.data?.user || {});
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

  async logout(): Promise<{ allowed: boolean; message: string }> {
    if (!isWithinLogoutWindowIST()) {
      throw new Error(LOGOUT_WINDOW_DENIED_MESSAGE);
    }
    try {
      const res = await apiClient.post('/auth/logout/');
      clearStoredAuth();
      return { allowed: true, message: res.data?.message || 'Successfully logged out.' };
    } catch (err: any) {
      if (err?.response?.status === 403) {
        const detail = err?.response?.data?.detail || LOGOUT_WINDOW_DENIED_MESSAGE;
        throw new Error(detail);
      }
      // Within valid logout window: clear local session even if network is offline
      clearStoredAuth();
      return { allowed: true, message: 'Successfully logged out.' };
    }
  },

  async verifyOtp(email: string, otp: string): Promise<{ verified: boolean; message: string }> {
    try {
      const res = await apiClient.post('/auth/verify-otp/', { email, otp_code: otp });
      return { verified: true, message: res.data?.message || 'OTP verified successfully.' };
    } catch (err: any) {
      const detail =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        'Invalid or expired verification code.';
      throw new Error(detail);
    }
  },

  async forgotPassword(email: string): Promise<{ sent: boolean; message: string }> {
    try {
      const res = await apiClient.post('/auth/forgot-password/', { email });
      return { sent: true, message: res.data?.message || `Password reset instructions sent to ${email}` };
    } catch (err: any) {
      const detail =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        'Unable to send reset instructions.';
      throw new Error(detail);
    }
  },

  async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      const res = await apiClient.post('/auth/reset-password/', { token, newPassword });
      return {
        success: true,
        message: res.data?.message || 'Your password has been successfully reset. Please log in.',
      };
    } catch (err: any) {
      const detail =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        'Password reset failed. Please verify your reset code and try again.';
      throw new Error(detail);
    }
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
    if (updates.avatarUrl !== undefined) backendUpdates.avatar_url = updates.avatarUrl;

    return apiFetchWithFallback(
      async () => {
        const res = await apiClient.put<any>('/auth/me/', backendUpdates);
        const mapped = mapBackendUser(res.data);
        localStorage.setItem(USER_KEY, JSON.stringify(mapped));
        return { ...res, data: mapped };
      },
      () => {
        const current = getStoredAuthUser() || MOCK_CURRENT_USER;
        const updated = { ...current, ...updates };
        localStorage.setItem(USER_KEY, JSON.stringify(updated));
        return updated;
      }
    );
  },

  async changePassword(payload: { email?: string; currentPassword?: string; newPassword: string }): Promise<{ message: string }> {
    try {
      const res = await apiClient.post('/auth/change-password/', {
        email: payload.email,
        current_password: payload.currentPassword,
        new_password: payload.newPassword,
      });
      return { message: res.data?.message || 'Password updated successfully.' };
    } catch (err: any) {
      const detail =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        'Failed to update password. Please verify your current password.';
      throw new Error(detail);
    }
  },
};
