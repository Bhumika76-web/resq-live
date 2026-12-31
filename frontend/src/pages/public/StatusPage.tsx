import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

interface StatusPageProps {
  title: string
  description: string
  code: string
}

export default function StatusPage({
  title,
  description,
  code,
}: StatusPageProps) {
  return (
    <main className="route-screen">
      <section className="route-panel">
        <span className="route-kicker">
          RESQ LIVE / {code}
        </span>

        <h1>{title}</h1>

        <p>{description}</p>

        <Link to="/" className="route-link">
          <ArrowLeft size={16} />
          Return to home
        </Link>
      </section>
    </main>
  )
}
