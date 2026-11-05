import { apiClient, apiFetchWithFallback } from './apiClient';
import { User, UserRole } from '../types';
import { 
  MOCK_CURRENT_USER, 
  MOCK_TRAINER_USER, 
  MOCK_CONTENT_ADMIN_USER, 
  MOCK_LMS_ADMIN_USER 
} from '../data/mockData';

export interface LoginPayload {
  email: string;
  password: string;
  role?: UserRole;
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

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    return apiFetchWithFallback(
      () => apiClient.post<AuthResponse>('/auth/login', payload),
      () => {
        let user = MOCK_CURRENT_USER;
        if (payload.role === 'trainer' || payload.email.includes('trainer')) {
          user = MOCK_TRAINER_USER;
        } else if (payload.role === 'content_admin' || payload.email.includes('content')) {
          user = MOCK_CONTENT_ADMIN_USER;
        } else if (payload.role === 'lms_admin' || payload.email.includes('admin')) {
          user = MOCK_LMS_ADMIN_USER;
        }
        const token = `hamotech_jwt_token_${user.role}_${Date.now()}`;
        localStorage.setItem('hamotech_auth_token', token);
        return { token, user };
      }
    );
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    return apiFetchWithFallback(
      () => apiClient.post<AuthResponse>('/auth/register', payload),
      () => {
        const newUser: User = {
          id: `usr_std_${Date.now()}`,
          fullName: payload.fullName,
          email: payload.email,
          mobile: payload.mobile,
          college: payload.college,
          studentId: payload.studentId || `HT-ST-${Math.floor(1000 + Math.random() * 9000)}`,
          role: 'student',
          profileCompleted: true,
          enrolledCourseId: 'crs_py_101',
          currentModuleId: 'mod_01',
          createdAt: new Date().toISOString(),
        };
        const token = `hamotech_jwt_token_student_${Date.now()}`;
        localStorage.setItem('hamotech_auth_token', token);
        return { token, user: newUser };
      }
    );
  },

  async verifyOtp(email: string, otp: string): Promise<{ verified: boolean; message: string }> {
    return apiFetchWithFallback(
      () => apiClient.post('/auth/verify-otp', { email, otp }),
      { verified: true, message: 'OTP verified successfully. You may now continue.' }
    );
  },

  async forgotPassword(email: string): Promise<{ sent: boolean; message: string }> {
    return apiFetchWithFallback(
      () => apiClient.post('/auth/forgot-password', { email }),
      { sent: true, message: `Password reset instructions sent to ${email}` }
    );
  },

  async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    return apiFetchWithFallback(
      () => apiClient.post('/auth/reset-password', { token, newPassword }),
      { success: true, message: 'Your password has been successfully reset. Please log in.' }
    );
  },

  async getProfile(): Promise<User> {
    return apiFetchWithFallback(
      () => apiClient.get<User>('/auth/profile'),
      MOCK_CURRENT_USER
    );
  },

  async updateProfile(updates: Partial<User>): Promise<User> {
    return apiFetchWithFallback(
      () => apiClient.put<User>('/auth/profile', updates),
      { ...MOCK_CURRENT_USER, ...updates }
    );
  }
};
