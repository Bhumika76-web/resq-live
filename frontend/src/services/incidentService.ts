import api from './api'
import type {
  CreateIncidentRequest,
  Incident,
  IncidentSummary,
  IncidentStatus,
  IncidentUpdate,
  PageResponse,
} from '../types/incident'

const endpoint = '/citizen/incidents'

function auth(token: string) {
  return { Authorization: `Bearer ${token}` }
}

export const incidentService = {
  async create(token: string, request: CreateIncidentRequest) {
    const response = await api.post<Incident>(endpoint, request, {
      headers: auth(token),
    })
    return response.data
  },

  async list(token: string, page = 0, status?: IncidentStatus) {
    const response = await api.get<PageResponse<IncidentSummary>>(
      endpoint,
      {
        headers: auth(token),
        params: { page, size: 10, status },
      },
    )
    return response.data
  },

  async get(token: string, id: number) {
    const response = await api.get<Incident>(`${endpoint}/${id}`, {
      headers: auth(token),
    })
    return response.data
  },

  async history(token: string, id: number, page = 0) {
    const response = await api.get<PageResponse<IncidentUpdate>>(
      `${endpoint}/${id}/history`,
      {
        headers: auth(token),
        params: { page, size: 20 },
      },
    )
    return response.data
  },
}
