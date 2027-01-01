export const incidentCategories = [
  'FLOOD',
  'EARTHQUAKE',
  'FIRE',
  'CYCLONE',
  'LANDSLIDE',
  'TSUNAMI',
  'TORNADO',
  'MEDICAL_EMERGENCY',
  'ACCIDENT',
  'OTHER',
] as const

export const incidentStatuses = [
  'REPORTED',
  'VERIFIED',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'CLOSED',
  'REJECTED',
] as const

export type IncidentCategory = typeof incidentCategories[number]
export type IncidentStatus = typeof incidentStatuses[number]
export type SeverityLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL'

export interface CreateIncidentRequest {
  title: string
  category: IncidentCategory
  description: string
  severity: number
  locationAddress: string
  latitude?: number
  longitude?: number
}

export interface IncidentSummary {
  id: number
  referenceCode: string
  title: string
  category: IncidentCategory
  severity: number
  severityLevel: SeverityLevel
  status: IncidentStatus
  locationAddress: string
  createdAt: string
  updatedAt: string
}

export interface Incident extends IncidentSummary {
  description: string
  latitude: number | null
  longitude: number | null
  version: number
}

export interface IncidentUpdate {
  id: number
  previousStatus: IncidentStatus | null
  newStatus: IncidentStatus
  message: string
  createdAt: string
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  first: boolean
  last: boolean
}

export function formatIncidentLabel(value: string): string {
  return value.toLowerCase().replaceAll('_', ' ')
    .replace(/\b\w/g, letter => letter.toUpperCase())
}

export function formatIncidentDate(value: string): string {
  return new Date(value).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}
