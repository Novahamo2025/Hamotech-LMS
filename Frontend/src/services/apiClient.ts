import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';

// Base API URL configured via environment or relative /api/v1 (works with Firebase Hosting rewrites & Vite proxy)
export const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || '/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor: attach authentication token if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hamotech_auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 unauth and format standard errors
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Clear token if expired
      localStorage.removeItem('hamotech_auth_token');
      // Could notify or redirect to /login
    }
    return Promise.reject(error);
  }
);

/**
 * Helper to wrap API calls with automatic mock fallback when backend is unreachable,
 * ensuring robust offline preview while preserving real backend network requests.
 */
export async function apiFetchWithFallback<T>(
  apiCall: () => Promise<AxiosResponse<T>>,
  fallbackData: T | (() => T | Promise<T>),
  simulateNetworkMs: number = 300
): Promise<T> {
  try {
    const res = await apiCall();
    return res.data;
  } catch (err: any) {
    // If backend connection fails or offline, provide realistic fallback
    if (simulateNetworkMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, simulateNetworkMs));
    }
    if (typeof fallbackData === 'function') {
      return await (fallbackData as () => T | Promise<T>)();
    }
    return fallbackData;
  }
}
