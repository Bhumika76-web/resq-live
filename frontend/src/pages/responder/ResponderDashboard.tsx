import { useRealtime } from '../../hooks/useRealtime'
import LiveConnection from '../../components/ui/LiveConnection'
import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker } from 'react-leaflet'
import { MapPin, RefreshCw, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { operationService } from '../../services/operationService'
import type { Operation, OperationStatus } from '../../types/operation'
import 'leaflet/dist/leaflet.css'
import '../../styles/responder.css'

export default function ResponderDashboard() {
  const { user, accessToken, logout } = useAuth()
  const [operations, setOperations] = useState<Operation[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [filter, setFilter] = useState<OperationStatus | 'ALL'>('ALL')
  const [revision, setRevision] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!accessToken) return
    let active = true

    operationService.list(accessToken)
      .then(data => {
        if (!active) return
        setOperations(data)
        setSelected(previous =>
          data.some(item => item.id === previous)
            ? previous
            : data[0]?.id ?? null
        )
        setError('')
      })
      .catch(() => {
        if (active) setError('Unable to load operations. Please refresh.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [accessToken, revision])

  const operation = operations.find(item => item.id === selected)
  const visible = operations.filter(
    item => filter === 'ALL' || item.status === filter
  )

  const connection = useRealtime(refresh)

  function refresh() {
    setLoading(true)
    setRevision(value => value + 1)
  }

  async function update(complete: boolean) {
    if (!accessToken || !operation || saving) return

    if (complete && notes.trim().length < 10) {
      setError('Enter at least 10 characters of resolution notes.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const updated = complete
        ? await operationService.complete(
            accessToken, operation.id, operation.version, notes.trim()
          )
        : await operationService.start(
            accessToken, operation.id, operation.version
          )

      setOperations(previous =>
        previous.map(item => item.id === updated.id ? updated : item)
      )
      setNotes('')
      setFilter('ALL')
    } catch {
      setError('Operation update failed. Refresh before retrying.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="responder-shell">
      <header className="responder-header">
        <strong className="responder-brand">resq.</strong>
        <span>FIELD OPERATIONS / DEMO</span>
        <button onClick={logout}><LogOut size={17} /> Sign out</button>
      </header>

      <main className="responder-main">
        <div className="responder-intro">
          <div>
            <small>RESPONDER WORKSPACE</small>
            <h1>Your operations.</h1>
          <LiveConnection status={connection} />
            <p>Welcome, {user?.fullName}. Manage your response assignments.</p>
          </div>
          <button disabled={loading || saving} onClick={refresh}>
            <RefreshCw size={17} /> Refresh
          </button>
        </div>

        <section className="responder-stats">
          {(['ASSIGNED', 'IN_PROGRESS', 'COMPLETED'] as const).map(status => (
            <button
              key={status}
              disabled={saving}
              aria-pressed={filter === status}
              onClick={() => setFilter(filter === status ? 'ALL' : status)}
            >
              <span>{status.replaceAll('_', ' ')}</span>
              <strong>
                {operations.filter(item => item.status === status).length}
              </strong>
            </button>
          ))}
        </section>

        {error && <p className="responder-error" role="alert">{error}</p>}
        {loading && <p role="status">Loading operations...</p>}

        <div className="responder-grid">
          <section className="responder-panel">
            <h2>Assignment queue</h2>
            <p>{visible.length} operations</p>

            {visible.map(item => (
              <button
                key={item.id}
                disabled={saving}
                className="responder-record"
                aria-pressed={selected === item.id}
                onClick={() => {
                  setSelected(item.id)
                  setNotes('')
                  setError('')
                }}
              >
                <small>OPERATION #{item.id}</small>
                <strong>{item.incident.title}</strong>
                <span>{item.status.replaceAll('_', ' ')}</span>
                <span>{item.incident.locationAddress}</span>
              </button>
            ))}

            {!loading && visible.length === 0 && (
              <p>No operations in this queue.</p>
            )}
          </section>

          <section className="responder-panel">
            {operation ? (
              <>
                <small>OPERATION #{operation.id}</small>
                <h2>{operation.incident.title}</h2>
                <p>{operation.incident.description}</p>
                <div className="responder-location">
                  <MapPin size={18} />
                  {operation.incident.locationAddress}
                </div>

                {operation.incident.latitude != null &&
                  operation.incident.longitude != null && (
                    <MapContainer
                      key={operation.id}
                      center={[
                        operation.incident.latitude,
                        operation.incident.longitude
                      ]}
                      zoom={14}
                      className="responder-map"
                    >
                      <TileLayer
                        attribution="&copy; OpenStreetMap contributors"
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <CircleMarker
                        center={[
                          operation.incident.latitude,
                          operation.incident.longitude
                        ]}
                        radius={10}
                        pathOptions={{ color: '#b62c32', fillOpacity: 0.8 }}
                      />
                    </MapContainer>
                  )}

                <div className="responder-metrics">
                  <div><small>Severity</small>
                    <strong>{operation.incident.severity}/10</strong>
                  </div>
                  <div><small>Match score</small>
                    <strong>{operation.matchingScore.toFixed(2)}</strong>
                  </div>
                  <div><small>Distance</small>
                    <strong>{operation.distanceKm.toFixed(2)} km</strong>
                  </div>
                </div>

                <p>Status: {operation.status.replaceAll('_', ' ')}</p>
                <p>Assigned: {new Date(operation.assignedAt).toLocaleString('en-IN')}</p>

                {operation.startedAt && (
                  <p>Started: {new Date(operation.startedAt).toLocaleString('en-IN')}</p>
                )}

                {operation.status === 'ASSIGNED' && (
                  <button
                    className="responder-primary"
                    disabled={saving || loading}
                    onClick={() => void update(false)}
                  >
                    {saving ? 'Updating...' : 'Start operation'}
                  </button>
                )}

                {operation.status === 'IN_PROGRESS' && (
                  <>
                    <label htmlFor="resolution">Resolution notes</label>
                    <textarea
                      id="resolution"
                      value={notes}
                      maxLength={2000}
                      rows={5}
                      onChange={event => setNotes(event.target.value)}
                      placeholder="Describe the actions taken and outcome..."
                    />
                    <small>{notes.length}/2000 characters</small>
                    <button
                      className="responder-primary"
                      disabled={saving || loading || notes.trim().length < 10}
                      onClick={() => void update(true)}
                    >
                      {saving ? 'Updating...' : 'Complete operation'}
                    </button>
                  </>
                )}

                {operation.status === 'COMPLETED' && (
                  <div className="responder-completed">
                    <ShieldCheck size={22} />
                    <strong>Operation completed</strong>
                    <p>{operation.resolutionNotes}</p>
                    {operation.completedAt && (
                      <p>{new Date(operation.completedAt).toLocaleString('en-IN')}</p>
                    )}
                    <p>Incident status: {operation.incident.status}</p>
                  </div>
                )}
              </>
            ) : (
              <p>Select an assignment to view operational details.</p>
            )}
          </section>
        </div>

        <footer>Simulation environment. For real emergencies in India, call 112.</footer>
      </main>
    </div>
  )
}
