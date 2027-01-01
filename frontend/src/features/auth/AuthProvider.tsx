import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from 'react'

import { AuthContext, type AuthSession } from './AuthContext'
import { authService } from '../../services/authService'
import type {
  LoginRequest,
  LoginResponse,
} from '../../types/auth'

let sessionQueue: Promise<unknown> = Promise.resolve()

function serialize<T>(operation: () => Promise<T>): Promise<T> {
  const next = sessionQueue.then(operation, operation)
  sessionQueue = next.then(
    () => undefined,
    () => undefined,
  )
  return next
}

async function buildSession(
  response: LoginResponse,
): Promise<AuthSession> {
  const user = await authService.getCurrentUser(
    response.accessToken,
  )

  return {
    user,
    accessToken: response.accessToken,
    expiresAt: Date.now() + response.expiresIn * 1000,
  }
}

let restoration: Promise<AuthSession> | null = null

function restoreSession(): Promise<AuthSession> {
  if (!restoration) {
    restoration = serialize(async () => {
      const response = await authService.refresh()
      return buildSession(response)
    }).finally(() => {
      restoration = null
    })
  }

  return restoration
}

export default function AuthProvider({
  children,
}: {
  children: ReactNode
}) {
  const [session, setSession] =
    useState<AuthSession | null>(null)

  const [isInitializing, setIsInitializing] =
    useState(true)

  const requestVersion = useRef(0)

  useEffect(() => {
    let active = true
    const version = requestVersion.current

    restoreSession()
      .then((restored) => {
        if (active && version === requestVersion.current) {
          setSession(restored)
        }
      })
      .catch(() => {
        if (active && version === requestVersion.current) {
          setSession(null)
        }
      })
      .finally(() => {
        if (active && version === requestVersion.current) {
          setIsInitializing(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (request: LoginRequest) => {
    const version = ++requestVersion.current

    try {
      const next = await serialize(async () => {
        const response = await authService.login(request)
        return buildSession(response)
      })

      if (version !== requestVersion.current) {
        throw new Error('Login request cancelled.')
      }

      setSession(next)
      return next.user
    } finally {
      if (version === requestVersion.current) {
        setIsInitializing(false)
      }
    }
  }, [])

  const logout = useCallback(async () => {
    ++requestVersion.current
    setSession(null)
    setIsInitializing(false)

    try {
      await serialize(() => authService.logout())
    } catch {
      window.alert(
        'Server logout could not be confirmed. Reconnect and try again.',
      )
    }
  }, [])

  useEffect(() => {
    if (!session) return

    let active = true
    const version = requestVersion.current

    const delay = Math.max(
      1000,
      session.expiresAt - Date.now() - 60000,
    )

    const timer = window.setTimeout(() => {
      serialize(async () => {
        if (!active || version !== requestVersion.current) {
          return null
        }

        const response = await authService.refresh()
        return buildSession(response)
      })
        .then((renewed) => {
          if (
            renewed &&
            active &&
            version === requestVersion.current
          ) {
            setSession(renewed)
          }
        })
        .catch(() => {
          if (active && version === requestVersion.current) {
            setSession(null)
          }
        })
    }, delay)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [session])

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        accessToken: session?.accessToken ?? null,
        isAuthenticated: session !== null,
        isInitializing,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}