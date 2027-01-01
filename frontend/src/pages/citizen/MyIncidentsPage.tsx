import { useRealtime } from '../../hooks/useRealtime'
import LiveConnection from '../../components/ui/LiveConnection'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CirclePlus, ClipboardList, RefreshCw } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { incidentService } from '../../services/incidentService'
import { parseApiError } from '../../utils/apiError'
import {
  incidentStatuses,
  formatIncidentLabel,
  formatIncidentDate,
} from '../../types/incident'
import type {
  IncidentSummary,
  IncidentStatus,
  PageResponse,
} from '../../types/incident'
import '../../styles/incidents.css'

export default function MyIncidentsPage() {
  const { accessToken } = useAuth()
  const [status, setStatus] = useState<IncidentStatus | ''>('')
  const [page, setPage] = useState(0)
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState<PageResponse<IncidentSummary> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!accessToken) return
    let active = true

    incidentService.list(accessToken, page, status || undefined)
      .then(data => {
        if (active) setResult(data)
      })
      .catch(exception => {
        if (active) setError(parseApiError(exception).message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [accessToken, page, status, revision])

  const connection = useRealtime(refresh)

  function refresh() {
    setLoading(true)
    setError('')
    setRevision(value => value + 1)
  }

  function changePage(next: number) {
    setLoading(true)
    setError('')
    setPage(next)
  }

  return (
    <section className="incident-workspace">
      <header className="incident-heading">
        <span className="incident-kicker">PERSONAL RECORDS / 02</span>
        <h1>My incidents.</h1>
          <LiveConnection status={connection} />
        <p>Monitor the progress of your submitted incident reports.</p>
      </header>

      <div className="incident-list-toolbar">
        <label className="incident-field">
          Filter by status
          <select value={status} onChange={e => {
            setLoading(true)
            setError('')
            setPage(0)
            setStatus(e.target.value as IncidentStatus | '')
          }}>
            <option value="">All statuses</option>
            {incidentStatuses.map(item => (
              <option key={item} value={item}>{formatIncidentLabel(item)}</option>
            ))}
          </select>
        </label>

        <button className="incident-secondary" onClick={refresh} disabled={loading}>
          <RefreshCw size={16} /> Refresh
        </button>

        <Link to="/citizen/report" className="incident-primary">
          <CirclePlus size={18} /> New report
        </Link>
      </div>

      {loading ? (
        <div className="incident-panel" role="status">Loading incident records...</div>
      ) : error ? (
        <div className="incident-error" role="alert">{error}</div>
      ) : result?.content.length === 0 ? (
        <div className="incident-panel incident-empty">
          <ClipboardList size={36} />
          <h2>No incidents found.</h2>
          <p>Your submitted reports will appear here.</p>
          <Link to="/citizen/report" className="incident-primary">Report an incident</Link>
        </div>
      ) : (
        <>
          <p className="incident-counter">{result?.totalElements ?? 0} incident records</p>
          <div className="incident-records">
            {result?.content.map(incident => (
              <Link key={incident.id}
                to={`/citizen/incidents/${incident.id}`}
                className="incident-record">
                <div className="incident-record-main">
                  <span className="incident-kicker">
                    {formatIncidentLabel(incident.category)} / #{incident.id}
                  </span>
                  <h2>{incident.title}</h2>
                  <p>{incident.locationAddress}</p>
                  <small>{formatIncidentDate(incident.createdAt)}</small>
                </div>

                <div className="incident-record-meta">
                  <span className={`severity-label severity-${incident.severityLevel.toLowerCase()}`}>
                    {incident.severityLevel} - {incident.severity}/10
                  </span>
                  <span className="incident-status">{formatIncidentLabel(incident.status)}</span>
                  <ArrowUpRight size={19} />
                </div>
              </Link>
            ))}
          </div>

          {result && (
            <div className="incident-pagination">
              <button className="incident-secondary" disabled={result.first}
                onClick={() => changePage(page - 1)}>Previous</button>
              <span>Page {page + 1} of {Math.max(1, result.totalPages)}</span>
              <button className="incident-secondary" disabled={result.last}
                onClick={() => changePage(page + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
