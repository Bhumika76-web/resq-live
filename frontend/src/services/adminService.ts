import api from './api'

import type {
  AdminIncident,
  AdminStats,
  UpdateIncidentStatusRequest,
} from '../types/admin'

import type {
  IncidentStatus,
  IncidentCategory,
  IncidentUpdate,
  PageResponse,
} from '../types/incident'

const endpoint = '/admin/incidents'

function auth(token: string) {
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
}

export const adminService = {
  async stats(token: string) {
    const response = await api.get<AdminStats>(
      `${endpoint}/stats`,
      auth(token),
    )
    return response.data
  },

  async list(
    token: string,
    page = 0,
    status?: IncidentStatus,
    category?: IncidentCategory,
    search?: string,
  ) {
    const response =
      await api.get<PageResponse<AdminIncident>>(
        endpoint,
        {
          ...auth(token),
          params: {
            page,
            size: 20,
            status,
            category,
            search,
          },
        },
      )

    return response.data
  },

  async get(token: string, id: number) {
    const response = await api.get<AdminIncident>(
      `${endpoint}/${id}`,
      auth(token),
    )
    return response.data
  },

  async history(token: string, id: number, page = 0) {
    const response =
      await api.get<PageResponse<IncidentUpdate>>(
        `${endpoint}/${id}/history`,
        {
          ...auth(token),
          params: { page, size: 20 },
        },
      )

    return response.data
  },

  async updateStatus(
    token: string,
    id: number,
    request: UpdateIncidentStatusRequest,
  ) {
    const response = await api.patch<AdminIncident>(
      `${endpoint}/${id}/status`,
      request,
      auth(token),
    )

    return response.data
  },
}
