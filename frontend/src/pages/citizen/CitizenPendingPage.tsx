import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

interface CitizenPendingPageProps {
  title: string
  description: string
}

export default function CitizenPendingPage({
  title,
  description,
}: CitizenPendingPageProps) {
  return (
    <section className="route-panel">
      <span className="route-kicker">
        CITIZEN WORKSPACE / DEVELOPMENT
      </span>

      <h1>{title}</h1>
      <p>{description}</p>

      <Link
        to="/citizen/dashboard"
        className="route-link"
      >
        <ArrowLeft size={16} />
        Back to overview
      </Link>
    </section>
  )
}
