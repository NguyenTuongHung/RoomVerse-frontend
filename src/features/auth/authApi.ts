import { apiRequest } from '../../lib/api-client';
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  Role,
  UserProfile,
} from './types';

const TOKEN_STORAGE_KEY = 'roomverse_access_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

function authHeaders(): Record<string, string> {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function register(payload: RegisterPayload): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function login(payload: LoginPayload): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function forgotPassword(email: string): Promise<{
  message: string;
  devOtp?: string;
  expiresInSeconds?: number;
}> {
  return apiRequest('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(payload: {
  email: string;
  otp: string;
  newPassword: string;
}): Promise<{ message: string }> {
  return apiRequest('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function getMe(): Promise<UserProfile> {
  return apiRequest<UserProfile>('/api/users/me', {
    headers: authHeaders(),
  });
}

export function updateMe(fullName: string): Promise<UserProfile> {
  return apiRequest<UserProfile>('/api/users/me', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ fullName }),
  });
}

export function listUsers(): Promise<UserProfile[]> {
  return apiRequest<UserProfile[]>('/api/admin/users', {
    headers: authHeaders(),
  });
}

export function updateUserRole(userId: number, role: Role): Promise<UserProfile> {
  return apiRequest<UserProfile>(`/api/admin/users/${userId}/role`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ role }),
  });
}
