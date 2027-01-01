import type { Incident } from './incident'

export type OperationStatus =
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'

export interface Operation {
  id: number
  incident: Incident
  status: OperationStatus
  matchingScore: number
  distanceKm: number
  assignedAt: string
  startedAt: string | null
  completedAt: string | null
  resolutionNotes: string | null
  version: number
}