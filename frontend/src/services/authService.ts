import api from './api'

import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  CurrentUser,
} from '../types/auth'

export const authService = {
  async login(
    credentials: LoginRequest,
  ): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>(
      '/auth/login',
      credentials,
    )

    return response.data
  },

  async register(
    details: RegisterRequest,
  ): Promise<RegisterResponse> {
    const response = await api.post<RegisterResponse>(
      '/auth/register',
      details,
    )

    return response.data
  },

  async getCurrentUser(
    accessToken: string,
  ): Promise<CurrentUser> {
    const response = await api.get<CurrentUser>(
      '/users/me',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    )

    return response.data
  },
}
