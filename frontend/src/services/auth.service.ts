import api from '@/lib/axios';
import type { ApiResponse, AuthResponse, LoginRequest, RegisterClientRequest, RegisterCoachRequest, ChangePasswordRequest } from '@/types';

export const authService = {
  login: (data: LoginRequest) =>
    api.post<ApiResponse<AuthResponse>>('/auth/login', data).then(r => r.data.data),

  registerClient: (data: RegisterClientRequest) =>
    api.post<ApiResponse<AuthResponse>>('/auth/register/client', data).then(r => r.data.data),

  registerCoach: (data: RegisterCoachRequest) =>
    api.post<ApiResponse<AuthResponse>>('/auth/register/coach', data).then(r => r.data.data),

  refresh: (refreshToken: string) =>
    api.post<ApiResponse<AuthResponse>>('/auth/refresh', { refreshToken }).then(r => r.data.data),

  logout: (refreshToken: string) =>
    api.post<ApiResponse<void>>('/auth/logout', { refreshToken }),

  changePassword: (data: ChangePasswordRequest) =>
    api.post<ApiResponse<void>>('/auth/change-password', data),
};
