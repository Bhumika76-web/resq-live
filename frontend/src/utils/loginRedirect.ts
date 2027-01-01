import type { Role } from '../types/auth'
import { getRoleDashboard } from './roleRoutes'

const allowedDestinations: Record<Role, readonly string[]> = {
  CITIZEN: [
    '/citizen/dashboard',
    '/citizen/report',
    '/citizen/incidents',
    '/citizen/safety',
    '/citizen/responder-access',
  ],
  RESPONDER: [
    '/responder/dashboard',
    '/responder/resources',
  ],
  ADMIN: [
    '/admin/dashboard',
    '/admin/resources',
    '/admin/responder-access',
  ],
}

export function getLoginDestination(
  role: Role,
  requestedPath: unknown,
): string {
  if (
    typeof requestedPath === 'string' &&
    allowedDestinations[role].includes(requestedPath)
  ) {
    return requestedPath
  }

  return getRoleDashboard(role)
}
