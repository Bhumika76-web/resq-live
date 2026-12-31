import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'

interface AuthLayoutProps {
  children: ReactNode
}

export default function AuthLayout({
  children,
}: AuthLayoutProps) {
  return (
    <main className="auth-shell">
      <aside className="auth-story">
        <Link to="/" className="auth-brand">
          resq<span>.</span>
          <small>LIVE</small>
        </Link>

        <div className="auth-story-content">
          <span className="auth-story-kicker">
            CONNECTED RESPONSE NETWORK
          </span>

          <h2>
            Every second<br />
            <em>matters.</em>
          </h2>

          <p>
            Connecting citizens, responders and
            administrators when it matters most.
          </p>
        </div>

        <div className="auth-radar" aria-hidden="true">
          <svg viewBox="0 0 400 400">
            <g fill="none" stroke="currentColor">
              <circle cx="200" cy="200" r="40" />
              <circle cx="200" cy="200" r="80" />
              <circle cx="200" cy="200" r="120" />
              <circle cx="200" cy="200" r="160" />
              <circle cx="200" cy="200" r="195" />

              <path d="M0 200H400 M200 0V400" />
              <path d="M60 60L340 340 M60 340L340 60" />
            </g>

            <circle
              cx="200"
              cy="200"
              r="15"
              fill="none"
              stroke="#e75b60"
            />

            <circle
              cx="200"
              cy="200"
              r="5"
              fill="#e75b60"
            />

            <circle cx="280" cy="120" r="4" fill="#d89b36" />
            <circle cx="100" cy="260" r="3" fill="#91bca7" />
          </svg>

          <span className="radar-label">
            NETWORK VISUALIZATION / 01
          </span>
        </div>

        <div className="auth-story-footer">
          <ShieldCheck size={18} />
          <span>BUILT FOR COORDINATED RESPONSE</span>
        </div>
      </aside>

      <section className="auth-main">
        <Link to="/" className="auth-back">
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <div className="auth-form-container">
          {children}
        </div>

        <footer className="auth-footer">
          ResQ Live is a portfolio demonstration.
          For real emergencies in India, call 112.
        </footer>
      </section>
    </main>
  )
}
