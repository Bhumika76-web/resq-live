import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  Link,
  Navigate,
  useNavigate,
  useLocation,
} from 'react-router-dom'

import {
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  LoaderCircle,
  LockKeyhole,
} from 'lucide-react'

import AuthLayout from '../../components/layout/AuthLayout'
import { useAuth } from '../../hooks/useAuth'
import { parseApiError } from '../../utils/apiError'
import { getLoginDestination } from '../../utils/loginRedirect'

import '../../styles/auth.css'

export default function LoginPage() {
  const { login, user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const requestedPath: unknown = location.state?.from

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (isSubmitting) return

    setError('')

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    setIsSubmitting(true)

    try {
      const authenticatedUser = await login({
        email: email.trim(),
        password,
      })

      navigate(
        getLoginDestination(
          authenticatedUser.role,
          requestedPath,
        ),
        { replace: true },
      )
    } catch (error: unknown) {
      const parsed = parseApiError(error)

      setError(parsed.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isAuthenticated && user) {
    return (
      <Navigate
        to={getLoginDestination(user.role, requestedPath)}
        replace
      />
    )
  }

  return (
    <AuthLayout>
      <div className="auth-heading">
        <span className="auth-kicker">
          <span />
          SECURE PORTAL / 01
        </span>

        <h1>Welcome back.</h1>

        <p>
          Sign in to access your response workspace.
        </p>
      </div>

      <form
        className="auth-form"
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
      >
        {error && (
          <div className="auth-error" role="alert">
            <AlertCircle size={19} />
            <span>{error}</span>
          </div>
        )}

        <div className="auth-field">
          <label htmlFor="login-email">
            Email address
          </label>

          <input
            id="login-email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            maxLength={254}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setError('')
            }}
            disabled={isSubmitting}
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="login-password">
            Password
          </label>

          <div className="auth-password">
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              autoComplete="current-password"
              maxLength={72}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setError('')
              }}
              disabled={isSubmitting}
              required
            />

            <button
              type="button"
              className="auth-password-toggle"
              aria-label={
                showPassword
                  ? 'Hide password'
                  : 'Show password'
              }
              onClick={() => {
                setShowPassword((previous) => !previous)
              }}
            >
              {showPassword
                ? <EyeOff size={19} />
                : <Eye size={19} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="auth-submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              Signing in...
              <LoaderCircle
                size={19}
                className="auth-spinner"
              />
            </>
          ) : (
            <>
              Sign in
              <ArrowRight size={19} />
            </>
          )}
        </button>
      </form>

      <div className="auth-switch">
        New to ResQ Live?
        <Link to="/register">Create an account</Link>
      </div>

      <div className="auth-security-note">
        <LockKeyhole size={16} />
        <span>
          Role-based access. Your workspace is
          determined by your account permissions.
        </span>
      </div>
    </AuthLayout>
  )
}
