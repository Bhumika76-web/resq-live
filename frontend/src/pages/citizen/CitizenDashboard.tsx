import { Link } from 'react-router-dom'

import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  Radio,
  ShieldCheck,
  Phone,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'

export default function CitizenDashboard() {
  const { user } = useAuth()

  const firstName =
    user?.fullName.trim().split(/\s+/)[0] || 'Citizen'

  return (
    <div className="citizen-dashboard">
      <section className="dashboard-heading">
        <span className="dashboard-kicker">
          YOUR RESPONSE WORKSPACE
        </span>

        <h1>Welcome, {firstName}.</h1>

        <p>
          Stay informed. Report responsibly. Stay safe.
        </p>
      </section>

      <section className="dashboard-report">
        <div className="dashboard-report-content">
          <span className="dashboard-kicker report-kicker">
            <Radio size={16} />
            INCIDENT REPORTING
          </span>

          <h2>Something happening nearby?</h2>

          <p>
            Share incident details and location with the
            simulated response network.
          </p>

          <Link
            to="/citizen/report"
            className="dashboard-report-button"
          >
            Report an incident
            <ArrowRight size={18} />
          </Link>
        </div>

        <div
          className="dashboard-signal"
          aria-hidden="true"
        >
          <svg viewBox="0 0 220 220">
            <g fill="none" stroke="currentColor">
              <circle cx="110" cy="110" r="25" />
              <circle cx="110" cy="110" r="50" />
              <circle cx="110" cy="110" r="75" />
              <circle cx="110" cy="110" r="100" />
              <path d="M0 110H220 M110 0V220" />
            </g>

            <circle
              cx="110"
              cy="110"
              r="6"
              fill="#b62c32"
            />

            <circle
              cx="110"
              cy="110"
              r="14"
              fill="none"
              stroke="#b62c32"
            />
          </svg>
        </div>
      </section>

      <div className="dashboard-grid">
        <section className="dashboard-incidents">
          <header className="dashboard-card-header">
            <h2>My incidents</h2>

            <Link
              to="/citizen/incidents"
              className="dashboard-inline-link"
            >
              View all
              <ArrowUpRight size={16} />
            </Link>
          </header>

          <div className="dashboard-empty">
            <div className="dashboard-empty-icon">
              <ClipboardList size={28} />
            </div>

            <h3>Incident tracking</h3>

            <p>
              Your submitted reports and response updates
              will appear here once the incident service
              is connected.
            </p>

            <span className="dashboard-development">
              SERVICE IN DEVELOPMENT
            </span>
          </div>
        </section>

        <section className="dashboard-safety">
          <span className="dashboard-kicker">
            <ShieldCheck size={16} />
            SAFETY FIRST
          </span>

          <h2>Real emergency?</h2>

          <p>
            Contact official emergency services directly.
          </p>

          <a
            href="tel:112"
            className="dashboard-emergency-number"
            aria-label="Call emergency services at 112"
          >
            <Phone size={25} />
            112
          </a>

          <span className="dashboard-helpline-label">
            INDIA EMERGENCY HELPLINE
          </span>

          <Link
            to="/citizen/safety"
            className="dashboard-inline-link"
          >
            View safety guidance
            <ArrowRight size={16} />
          </Link>
        </section>
      </div>

      <div className="dashboard-notice">
        <ShieldCheck size={20} />

        <p>
          <strong>Demonstration environment.</strong>
          {' '}ResQ Live does not dispatch real emergency
          services. Never rely on this application during
          an actual emergency.
        </p>
      </div>
    </div>
  )
}
