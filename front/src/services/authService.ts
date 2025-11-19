import { apiFetch } from './apiClient';
import type { LoginDto, RegisterDto, RefreshDto, Role } from '../types';

interface AuthResponse {
  token: string;
  refreshToken?: string;
  email?: string;
  role?: Role;
  id?: number;
}

export const authService = {
  register(dto: RegisterDto) {
    return apiFetch<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: dto,
    });
  },
  login(dto: LoginDto) {
    return apiFetch<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: dto,
    });
  },
  refresh(dto: RefreshDto) {
    return apiFetch<AuthResponse>('/api/auth/refresh', {
      method: 'POST',
      body: dto,
    });
  },
};
