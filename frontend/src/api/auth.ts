import { apiClient } from './client';
import { User } from '../types/user';

export type IdentityDocumentType = 'NID' | 'DRIVING_LICENSE';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: 'DRIVER' | 'HOST';
  idDocumentType?: IdentityDocumentType;
  idDocumentNumber?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const authApi = {
  async register(data: RegisterPayload): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/register', data);
    if (res?.data) return res.data;
    throw new Error('Registration failed');
  },

  async login(data: LoginPayload): Promise<AuthResponse> {
    const res = await apiClient.post<AuthResponse>('/auth/login', data);
    if (res?.data) return res.data;
    throw new Error('Login failed');
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Clear local session even if server is unreachable
    }
  },

  async me(): Promise<User> {
    const res = await apiClient.get<User>('/auth/me');
    if (res?.data) return res.data;
    throw new Error('Failed to verify session');
  }
};