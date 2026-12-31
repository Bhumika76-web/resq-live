import type { Role } from '../types/auth'
import { getRoleDashboard } from './roleRoutes'

const allowedDestinations: Record<Role, readonly string[]> = {
  CITIZEN: [
    '/citizen/dashboard',
    '/citizen/report',
    '/citizen/incidents',
    '/citizen/safety',
  ],
  RESPONDER: [
    '/responder/dashboard',
  ],
  ADMIN: [
    '/admin/dashboard',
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
