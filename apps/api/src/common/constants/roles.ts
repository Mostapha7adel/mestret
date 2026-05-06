export const ROLES_KEY = 'roles';

export type AppRole = 'SUPER_ADMIN' | 'ADMIN' | 'RESTAURANT_MANAGER';

export function isAdminRole(role: AppRole) {
  return role === 'SUPER_ADMIN' || role === 'ADMIN';
}

export function hasRequiredRole(userRole: AppRole, requiredRoles: AppRole[]) {
  if (userRole === 'SUPER_ADMIN') {
    return true;
  }
  return requiredRoles.includes(userRole);
}
