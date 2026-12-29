import { Role } from '@/types/request';

export function getRoleFromRequest(req: Request): Role {
  const headerRole = req.headers.get('x-user-role')?.toUpperCase();
  if (headerRole === 'ADMIN' || headerRole === 'MANAGER' || headerRole === 'USER') {
    return headerRole;
  }
  return 'USER';
}
