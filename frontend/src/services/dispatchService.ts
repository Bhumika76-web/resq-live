import api from './api'
import type { Assignment, Recommendation } from '../types/dispatch'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })
const path = (id: number) => `/admin/incidents/${id}`
export const dispatchService = {
  async recommend(token: string, id: number) {
    return (await api.get<Recommendation[]>(`${path(id)}/recommendations`, auth(token))).data
  },
  async get(token: string, id: number) {
    return (await api.get<Assignment>(`${path(id)}/assignment`, auth(token))).data
  },
  async assign(token: string, id: number, responderId: number, version: number) {
    return (await api.post<Assignment>(`${path(id)}/assignment`, { responderId, version }, auth(token))).data
  },
}
