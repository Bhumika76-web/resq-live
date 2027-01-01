import type { IncidentStatus } from './incident'

export interface MatchScore {
  score: number
  distanceKm: number
  proximityContribution: number
  specializationContribution: number
  workloadContribution: number
  readinessContribution: number
}
export interface Recommendation {
  responderId: number
  fullName: string
  latitude: number
  longitude: number
  activeAssignments: number
  maxActiveAssignments: number
  readinessScore: number
  matching: MatchScore
}
export interface Assignment {
  id: number
  incidentId: number
  incidentTitle: string
  incidentStatus: IncidentStatus
  responderId: number
  responderName: string
  status: 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED'
  matchingScore: number
  distanceKm: number
  assignedAt: string
  incidentVersion: number
  version: number
}
