import api from './api'
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  CurrentUser,
} from '../types/auth'

const sessionHeaders = {
  'X-ResQ-Session': '1',
}

export const authService = {
  async login(request: LoginRequest): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>(
      '/auth/login',
      request,
      { withCredentials: true },
    )
    return response.data
  },

  async register(request: RegisterRequest): Promise<RegisterResponse> {
    const response = await api.post<RegisterResponse>(
      '/auth/register',
      request,
    )
    return response.data
  },

  async getCurrentUser(token: string): Promise<CurrentUser> {
    const response = await api.get<CurrentUser>('/users/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    return response.data
  },

  async refresh(): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>(
      '/auth/refresh',
      null,
      {
        withCredentials: true,
        headers: sessionHeaders,
      },
    )
    return response.data
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout', null, {
      withCredentials: true,
      headers: sessionHeaders,
    })
  },
}