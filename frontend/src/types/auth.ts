export type Role = 'CITIZEN' | 'RESPONDER' | 'ADMIN'

export type AccountStatus =
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'DISABLED'

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  userId: number
  fullName: string
  email: string
  role: Role
}

export interface RegisterRequest {
  fullName: string
  email: string
  password: string
  phone?: string
}

export interface RegisterResponse {
  id: number
  fullName: string
  email: string
  role: Role
  createdAt: string
  message: string
}

export interface CurrentUser {
  id: number
  fullName: string
  email: string
  role: Role
  accountStatus: AccountStatus
}

export interface ApiErrorResponse {
  status?: number
  message?: string
  errors?: Record<string, string>
}
