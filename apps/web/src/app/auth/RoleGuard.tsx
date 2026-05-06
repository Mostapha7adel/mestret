import { Navigate, Outlet } from 'react-router';
import { useAuth } from '@/app/auth/AuthContext';
import type { RoleName } from '@/app/types';

interface RoleGuardProps {
  allowedRoles: RoleName[];
}

export function RoleGuard({ allowedRoles }: RoleGuardProps) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'SUPER_ADMIN') {
    return <Outlet />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
