import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  Link,
  Navigate,
  useLocation,
} from 'react-router-dom'

import {
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  LoaderCircle,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react'

import AuthLayout from '../../components/layout/AuthLayout'
import { useAuth } from '../../hooks/useAuth'
import { authService } from '../../services/authService'
import { parseApiError } from '../../utils/apiError'
import { getRoleDashboard } from '../../utils/roleRoutes'

import '../../styles/auth.css'

export default function RegisterPage() {
  const { user, isAuthenticated } = useAuth()
  const location = useLocation()
  const applying = new URLSearchParams(location.search).get("apply") === "responder"
  const loginPath = applying ? "/login?apply=responder" : "/login"

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] =
    useState<Record<string, string>>({})
  const [registered, setRegistered] = useState(false)

  function clearErrors() {
    setError('')
    setFieldErrors({})
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    if (isSubmitting) return

    clearErrors()

    const errors: Record<string, string> = {}

    if (fullName.trim().length < 2) {
      errors.fullName = 'Enter your full name.'
    }

    if (!email.trim()) {
      errors.email = 'Enter your email address.'
    }

    if (
      phone.trim() &&
      !/^\+?[0-9]{10,15}$/.test(phone.trim())
    ) {
      errors.phone = 'Enter a valid phone number.'
    }

    if (password.length < 8) {
      errors.password =
        'Password must contain at least 8 characters.'
    }

    if (new TextEncoder().encode(password).length > 72) {
      errors.password =
        'Password exceeds the supported length.'
    }

    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.'
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setIsSubmitting(true)

    try {
      await authService.register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        ...(phone.trim()
          ? { phone: phone.trim() }
          : {}),
      })

      setPassword('')
      setConfirmPassword('')
      setRegistered(true)
    } catch (error: unknown) {
      const parsed = parseApiError(error)

      setError(parsed.message)
      setFieldErrors(parsed.fieldErrors)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isAuthenticated && user) {
    return (
      <Navigate
        to={applying && user.role === "CITIZEN" ? "/citizen/responder-access" : getRoleDashboard(user.role)}
        replace
      />
    )
  }

  if (registered) {
    return (
      <AuthLayout>
        <div className="auth-success">
          <div className="auth-success-icon">
            <CheckCircle2 size={32} />
          </div>

          <span className="auth-kicker">
            ACCOUNT CREATED / 02
          </span>

          <h1>You're part of the network.</h1>

          <p>
            Your citizen account has been created
            successfully. Sign in to access your workspace.
          </p>

          <Link to={loginPath} className="auth-submit">
            Continue to sign in
            <ArrowRight size={19} />
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <div className="auth-heading">
        <span className="auth-kicker">
          <span />
          {applying ? "RESPONDER APPLICATION / 02" : "CITIZEN ACCESS / 02"}
        </span>

        <h1>{applying ? "Become a responder." : "Join the network."}</h1>

        <p>
          {applying ? "Create an applicant account, then sign in to submit your responder application." : "Create your citizen account to report incidents and track response activity."}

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
          <label htmlFor="register-name">
            Full name
          </label>

          <input
            id="register-name"
            name="fullName"
            autoComplete="name"
            placeholder="Your full name"
            value={fullName}
            maxLength={120}
            disabled={isSubmitting}
            required
            aria-invalid={!!fieldErrors.fullName}
            onChange={(event) => {
              setFullName(event.target.value)
              clearErrors()
            }}
          />

          {fieldErrors.fullName && (
            <small className="auth-field-error" role="alert">
              {fieldErrors.fullName}
            </small>
          )}
        </div>

        <div className="auth-field">
          <label htmlFor="register-email">
            Email address
          </label>

          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            maxLength={254}
            disabled={isSubmitting}
            required
            aria-invalid={!!fieldErrors.email}
            onChange={(event) => {
              setEmail(event.target.value)
              clearErrors()
            }}
          />

          {fieldErrors.email && (
            <small className="auth-field-error" role="alert">
              {fieldErrors.email}
            </small>
          )}
        </div>

        <div className="auth-field">
          <label htmlFor="register-phone">
            Phone number
            <span className="auth-optional">Optional</span>
          </label>

          <input
            id="register-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91XXXXXXXXXX"
            value={phone}
            maxLength={16}
            disabled={isSubmitting}
            aria-invalid={!!fieldErrors.phone}
            onChange={(event) => {
              setPhone(event.target.value)
              clearErrors()
            }}
          />

          {fieldErrors.phone && (
            <small className="auth-field-error" role="alert">
              {fieldErrors.phone}
            </small>
          )}
        </div>

        <div className="auth-field">
          <label htmlFor="register-password">
            Password
          </label>

          <div className="auth-password">
            <input
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              maxLength={72}
              disabled={isSubmitting}
              required
              aria-invalid={!!fieldErrors.password}
              onChange={(event) => {
                setPassword(event.target.value)
                clearErrors()
              }}
            />

            <button
              type="button"
              className="auth-password-toggle"
              aria-label={
                showPassword
                  ? 'Hide passwords'
                  : 'Show passwords'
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

          {fieldErrors.password && (
            <small className="auth-field-error" role="alert">
              {fieldErrors.password}
            </small>
          )}
        </div>

        <div className="auth-field">
          <label htmlFor="confirm-password">
            Confirm password
          </label>

          <input
            id="confirm-password"
            name="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repeat your password"
            value={confirmPassword}
            maxLength={72}
            disabled={isSubmitting}
            required
            aria-invalid={!!fieldErrors.confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value)
              clearErrors()
            }}
          />

          {fieldErrors.confirmPassword && (
            <small className="auth-field-error" role="alert">
              {fieldErrors.confirmPassword}
            </small>
          )}
        </div>

        <button
          type="submit"
          className="auth-submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              Creating account...
              <LoaderCircle
                size={19}
                className="auth-spinner"
              />
            </>
          ) : (
            <>
              Create account
              <ArrowRight size={19} />
            </>
          )}
        </button>
      </form>

      <div className="auth-switch">
        Already registered?
        <Link to={loginPath}>Sign in</Link>
      </div>

      <div className="auth-security-note">
        <ShieldCheck size={18} />
        <span>
          Public registration creates citizen accounts only.
          Responder and administrator access is managed
          separately.
        </span>
      </div>
    </AuthLayout>
  )
}
