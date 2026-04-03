import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';
import type { Role } from '@/types';

interface Props {
  allowedRoles: Role[];
  children: React.ReactNode;
}

export function RoleGuard({ allowedRoles, children }: Props) {
  const role = useAuthStore((s) => s.role);

  if (!role || !allowedRoles.includes(role)) {
    const redirect = role === 'ADMIN' ? '/admin' : role === 'COACH' ? '/coach' : role === 'CLIENT' ? '/client' : '/login';
    return <Navigate to={redirect} replace />;
  }

  return <>{children}</>;
}
