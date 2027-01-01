import api from './api'
import type { Operation } from '../types/operation'

const endpoint = '/responder/assignments'

const auth = (token: string) => ({
  headers: { Authorization: `Bearer ${token}` },
})

export const operationService = {
  async list(token: string) {
    const response = await api.get<Operation[]>(endpoint, auth(token))
    return response.data
  },

  async start(token: string, id: number, version: number) {
    const response = await api.patch<Operation>(
      `${endpoint}/${id}/start`,
      { version },
      auth(token),
    )
    return response.data
  },

  async complete(
    token: string,
    id: number,
    version: number,
    resolutionNotes: string,
  ) {
    const response = await api.patch<Operation>(
      `${endpoint}/${id}/complete`,
      { version, resolutionNotes },
      auth(token),
    )
    return response.data
  },
}