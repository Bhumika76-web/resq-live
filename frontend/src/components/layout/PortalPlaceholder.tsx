import { Link } from 'react-router-dom'
import { ArrowLeft, LogOut, ShieldCheck } from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'

interface PortalPlaceholderProps {
  title: string
}

export default function PortalPlaceholder({
  title,
}: PortalPlaceholderProps) {
  const { user, logout } = useAuth()

  return (
    <main className="route-screen">
      <section className="route-panel">
        <span className="route-kicker">
          RESQ LIVE / SECURE ACCESS
        </span>

        <ShieldCheck size={36} />

        <h1>{title}</h1>

        <p>Welcome, {user?.fullName}.</p>

        <p>
          Your authenticated workspace is under development.
        </p>

        <div className="route-details">
          <span>ACCOUNT ROLE</span>
          <strong>{user?.role}</strong>

          <span>EMAIL ADDRESS</span>
          <strong>{user?.email}</strong>
        </div>

        <button
          type="button"
          className="route-button"
          onClick={logout}
        >
          <LogOut size={18} />
          Sign out
        </button>

        <Link to="/" className="route-link">
          <ArrowLeft size={16} />
          Return to home
        </Link>
      </section>
    </main>
  )
}
