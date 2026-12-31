import type { Role } from '../types/auth'

const roleRoutes: Record<Role, string> = {
  CITIZEN: '/citizen/dashboard',
  RESPONDER: '/responder/dashboard',
  ADMIN: '/admin/dashboard',
}

export function getRoleDashboard(role: Role): string {
  return roleRoutes[role]
}
