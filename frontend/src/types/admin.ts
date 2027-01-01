import type {
  Incident,
  IncidentStatus,
  SeverityLevel,
} from './incident'

export interface PriorityResult {
  score: number
  level: SeverityLevel
  severityContribution: number
  waitingContribution: number
  categoryContribution: number
}

export interface AdminIncident {
  incident: Incident
  priority: PriorityResult
}

export interface AdminStats {
  total: number
  reported: number
  verified: number
  assigned: number
  inProgress: number
  resolved: number
  closed: number
  rejected: number
  active: number
}

export interface UpdateIncidentStatusRequest {
  status: IncidentStatus
  message: string
  version: number
}
