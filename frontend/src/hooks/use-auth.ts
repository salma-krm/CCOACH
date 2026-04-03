import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';
import { authService } from '@/services/auth.service';
import type { LoginRequest, RegisterClientRequest, RegisterCoachRequest } from '@/types';
import { toast } from 'sonner';

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: LoginRequest) => authService.login(data),
    onSuccess: (data) => {
      setAuth(data);
      toast.success('Welcome back!');
      const route = data.role === 'ADMIN' ? '/admin' : data.role === 'COACH' ? '/coach' : '/client';
      navigate(route);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Login failed');
    },
  });
}

export function useRegisterClient() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: RegisterClientRequest) => authService.registerClient(data),
    onSuccess: (data) => {
      setAuth(data);
      toast.success('Account created successfully!');
      navigate('/client');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Registration failed');
    },
  });
}

export function useRegisterCoach() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: RegisterCoachRequest) => authService.registerCoach(data),
    onSuccess: (data) => {
      setAuth(data);
      toast.success('Coach account created!');
      navigate('/coach');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Registration failed');
    },
  });
}

export function useLogout() {
  const { refreshToken, logout } = useAuthStore();
  const navigate = useNavigate();

  return () => {
    if (refreshToken) {
      authService.logout(refreshToken).catch(() => {});
    }
    logout();
    navigate('/login');
    toast.success('Logged out');
  };
}
