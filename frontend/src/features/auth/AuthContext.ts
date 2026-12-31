import { createContext } from 'react'

import type {
  CurrentUser,
  LoginRequest,
} from '../../types/auth'

export interface AuthSession {
  user: CurrentUser
  accessToken: string
  expiresAt: number
}

export interface AuthContextValue {
  user: CurrentUser | null
  accessToken: string | null
  isAuthenticated: boolean
  login: (credentials: LoginRequest) => Promise<CurrentUser>
  logout: () => void
}

export const AuthContext =
  createContext<AuthContextValue | undefined>(undefined)
