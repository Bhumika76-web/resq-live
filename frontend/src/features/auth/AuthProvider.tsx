import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react'

import type { ReactNode } from 'react'
import type { LoginRequest } from '../../types/auth'
import type { AuthSession } from './AuthContext'

import { AuthContext } from './AuthContext'
import { authService } from '../../services/authService'

interface AuthProviderProps {
  children: ReactNode
}

export default function AuthProvider({
  children,
}: AuthProviderProps) {
  const [session, setSession] =
    useState<AuthSession | null>(null)

  const requestVersion = useRef(0)

  const logout = useCallback(() => {
    requestVersion.current += 1
    setSession(null)
  }, [])

  const login = useCallback(
    async (credentials: LoginRequest) => {
      const version = ++requestVersion.current

      setSession(null)

      const response =
        await authService.login(credentials)

      const expiresAt =
        Date.now() + response.expiresIn * 1000

      const user = await authService.getCurrentUser(
        response.accessToken,
      )

      if (version !== requestVersion.current) {
        throw new Error('Login cancelled')
      }

      if (Date.now() >= expiresAt) {
        throw new Error('Session expired')
      }

      setSession({
        user,
        accessToken: response.accessToken,
        expiresAt,
      })

      return user
    },
    [],
  )

  useEffect(() => {
    if (!session) return

    const remainingTime =
      session.expiresAt - Date.now()

    const timer = window.setTimeout(
      logout,
      Math.max(0, remainingTime),
    )

    return () => window.clearTimeout(timer)
  }, [session, logout])

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        accessToken: session?.accessToken ?? null,
        isAuthenticated: session !== null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
