import { useRealtime } from '../../hooks/useRealtime'
import LiveConnection from '../../components/ui/LiveConnection'
import { useEffect, useState } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Copy, MapPin, RefreshCw } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { incidentService } from '../../services/incidentService'
import { parseApiError } from '../../utils/apiError'
import { formatIncidentLabel, formatIncidentDate } from '../../types/incident'
import type { Incident, IncidentUpdate, PageResponse } from '../../types/incident'
import '../../styles/incidents.css'

export default function IncidentDetailsPage() {
  const { incidentId } = useParams()
  const { accessToken } = useAuth()
  const location = useLocation()
  const id = Number(incidentId)

  const [incident, setIncident] = useState<Incident | null>(null)
  const [history, setHistory] = useState<PageResponse<IncidentUpdate> | null>(null)
  const [historyPage, setHistoryPage] = useState(0)
  const [revision, setRevision] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copyMessage, setCopyMessage] = useState('')

  useEffect(() => {
    if (!accessToken || !Number.isSafeInteger(id) || id <= 0) return
    let active = true

    Promise.all([
      incidentService.get(accessToken, id),
      incidentService.history(accessToken, id, historyPage),
    ])
      .then(([details, updates]) => {
        if (active) {
          setIncident(details)
          setHistory(updates)
        }
      })
      .catch(exception => {
        if (active) setError(parseApiError(exception).message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [accessToken, id, historyPage, revision])

  const connection = useRealtime(refresh)

  function refresh() {
    setLoading(true)
    setError('')
    setRevision(value => value + 1)
  }

  function changeHistoryPage(next: number) {
    setLoading(true)
    setError('')
    setHistoryPage(next)
  }

  async function copyReference() {
    if (!incident) return
    try {
      await navigator.clipboard.writeText(incident.referenceCode)
      setCopyMessage('Reference copied.')
    } catch {
      setCopyMessage('Copy unavailable. Select the reference manually.')
    }
  }

  if (!Number.isSafeInteger(id) || id <= 0) {
    return <div className="incident-error">Invalid incident reference.</div>
  }

  return (
    <section className="incident-workspace">
          <LiveConnection status={connection} />
      <Link to="/citizen/incidents" className="incident-back">
        <ArrowLeft size={17} /> Back to my incidents
      </Link>

      {location.state?.submitted && (
        <div className="incident-notice">
          <CheckCircle2 size={21} />
          Your simulated incident report was submitted successfully.
        </div>
      )}

      {loading ? (
        <div className="incident-panel" role="status">Loading incident details...</div>
      ) : error ? (
        <div className="incident-error" role="alert">{error}</div>
      ) : incident && (
        <>
          <header className="incident-heading">
            <span className="incident-kicker">TRACKING RECORD / #{incident.id}</span>
            <h1>{incident.title}</h1>
            <p>{formatIncidentLabel(incident.category)}</p>
          </header>

          <div className="incident-detail-grid">
            <section className="incident-panel">
              <div className="incident-map-toolbar">
                <span className="incident-status">
                  {formatIncidentLabel(incident.status)}
                </span>
                <span className={`severity-label severity-${incident.severityLevel.toLowerCase()}`}>
                  {incident.severityLevel} - {incident.severity}/10
                </span>
              </div>

              <h2>Report details</h2>
              <p className="incident-description">{incident.description}</p>

              <div className="incident-detail-location">
                <MapPin size={20} />
                <div>
                  <strong>{incident.locationAddress}</strong>
                  {incident.latitude !== null && incident.longitude !== null && (
                    <p className="coordinate-text">
                      {incident.latitude}, {incident.longitude}
                    </p>
                  )}
                </div>
              </div>

              <span className="incident-kicker">TRACKING REFERENCE</span>
              <div className="incident-reference">{incident.referenceCode}</div>
              <button className="incident-secondary" onClick={copyReference}>
                <Copy size={16} /> Copy reference
              </button>
              <small role="status">{copyMessage}</small>

              <p className="incident-counter">
                Reported: {formatIncidentDate(incident.createdAt)}
              </p>
              <p className="incident-counter">
                Last updated: {formatIncidentDate(incident.updatedAt)}
              </p>
            </section>

            <section className="incident-panel">
              <div className="incident-map-toolbar">
                <span className="incident-kicker">RESPONSE HISTORY</span>
                <button className="incident-secondary" onClick={refresh}>
                  <RefreshCw size={16} /> Refresh
                </button>
              </div>
              <h2>Activity timeline</h2>

              <div className="incident-timeline">
                {history?.content.map(update => (
                  <article key={update.id} className="timeline-entry">
                    <span className="timeline-dot" />
                    <strong>{formatIncidentLabel(update.newStatus)}</strong>
                    <p>{update.message}</p>
                    <small>{formatIncidentDate(update.createdAt)}</small>
                  </article>
                ))}
                {history?.content.length === 0 && <p>No activity recorded.</p>}
              </div>

              {history && history.totalPages > 1 && (
                <div className="incident-pagination">
                  <button className="incident-secondary" disabled={history.first}
                    onClick={() => changeHistoryPage(historyPage - 1)}>Previous</button>
                  <span>{historyPage + 1}/{history.totalPages}</span>
                  <button className="incident-secondary" disabled={history.last}
                    onClick={() => changeHistoryPage(historyPage + 1)}>Next</button>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </section>
  )
}
