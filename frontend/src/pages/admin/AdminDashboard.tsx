import { useRealtime } from '../../hooks/useRealtime'
import LiveConnection from '../../components/ui/LiveConnection'
import { useEffect, useState } from 'react'
import axios from 'axios'

import {
  Activity,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Search,
  MapPin,
  Clock,
  X,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { adminService } from '../../services/adminService'
import SmartDispatch from './SmartDispatch'
import AdminIncidentMap from '../../components/map/AdminIncidentMap'

import type {
  AdminIncident,
  AdminStats,
} from '../../types/admin'

import {
  incidentStatuses,
  incidentCategories,
  formatIncidentLabel,
  formatIncidentDate,
} from '../../types/incident'

import type {
  IncidentStatus,
  IncidentCategory,
  IncidentUpdate,
  PageResponse,
} from '../../types/incident'

import '../../styles/admin.css'

function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 409) {
      return 'Incident changed. Refresh before trying again.'
    }

    return error.response?.data?.message ||
      error.message ||
      'Request failed.'
  }

  return 'An unexpected error occurred.'
}

export default function AdminDashboard() {
  const { accessToken } = useAuth()

  const [stats, setStats] = useState<AdminStats | null>(null)

  const [queue, setQueue] =
    useState<PageResponse<AdminIncident> | null>(null)

  const [status, setStatus] =
    useState<IncidentStatus | ''>('')

  const [category, setCategory] =
    useState<IncidentCategory | ''>('')

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [revision, setRevision] = useState(0)

  const [selectedId, setSelectedId] =
    useState<number | null>(null)

  const [detail, setDetail] =
    useState<AdminIncident | null>(null)

  const [history, setHistory] =
    useState<PageResponse<IncidentUpdate> | null>(null)

  const [historyPage, setHistoryPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [detailError, setDetailError] = useState('')
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState('')
  const [updatedAt, setUpdatedAt] = useState('')

  useEffect(() => {
    if (!accessToken) return

    let active = true

    Promise.all([
      adminService.stats(accessToken),
      adminService.list(
        accessToken,
        page,
        status || undefined,
        category || undefined,
        search || undefined,
      ),
    ])
      .then(([statistics, incidents]) => {
        if (!active) return

        setStats(statistics)
        setQueue(incidents)
        setUpdatedAt(new Date().toLocaleTimeString('en-IN'))
      })
      .catch(error => {
        if (active) setError(errorMessage(error))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [
    accessToken,
    page,
    status,
    category,
    search,
    revision,
  ])

  useEffect(() => {
    if (!accessToken || selectedId === null) return

    let active = true

    Promise.all([
      adminService.get(accessToken, selectedId),
      adminService.history(
        accessToken,
        selectedId,
        historyPage,
      ),
    ])
      .then(([incident, updates]) => {
        if (!active) return

        setDetail(incident)
        setHistory(updates)
      })
      .catch(error => {
        if (active) setDetailError(errorMessage(error))
      })
      .finally(() => {
        if (active) setDetailLoading(false)
      })

    return () => { active = false }
  }, [accessToken, selectedId, historyPage, revision])

  const connection = useRealtime(refresh)

  function refresh() {
    setLoading(true)
    setError('')
    setDetailError('')
    if (selectedId !== null) setDetailLoading(true)
    setRevision(value => value + 1)
  }

  function selectIncident(id: number) {
    if (saving || id === selectedId) return

    setSelectedId(id)
    setDetail(null)
    setHistory(null)
    setHistoryPage(0)
    setDetailLoading(true)
    setDetailError('')
    setMessage('')
    setSuccess('')
  }

  async function updateStatus(next: IncidentStatus) {
    if (!accessToken || !detail || saving || detailLoading) return

    if (message.trim().length < 5) {
      setDetailError('Enter a reason of at least 5 characters.')
      return
    }

    setSaving(true)
    setDetailError('')
    setSuccess('')

    try {
      const updated = await adminService.updateStatus(
        accessToken,
        detail.incident.id,
        {
          status: next,
          message: message.trim(),
          version: detail.incident.version,
        },
      )

      setDetail(updated)
      setMessage('')
      setSuccess(
        `Incident ${formatIncidentLabel(next).toLowerCase()} successfully.`,
      )
      refresh()
    } catch (error) {
      setDetailError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const incidents = queue?.content ?? []

  const cards = [
    {
      label: 'Active incidents',
      value: stats?.active,
      icon: Activity,
    },
    {
      label: 'Awaiting verification',
      value: stats?.reported,
      icon: AlertTriangle,
    },
    {
      label: 'Verified incidents',
      value: stats?.verified,
      icon: ShieldCheck,
    },
    {
      label: 'Resolved / closed',
      value: stats
        ? stats.resolved + stats.closed
        : undefined,
      icon: CheckCircle2,
    },
  ]

  return (
    <section className="admin-dashboard">
      <div className="admin-heading">
        <div>
          <span className="admin-kicker">
            RESQ / OPERATIONS CONTROL
          </span>

          <h1>Command center.</h1>
          <LiveConnection status={connection} />

          <p>
            Monitor emergencies, evaluate urgency and
            coordinate response operations.
          </p>
        </div>

        <button
          className="admin-button"
          onClick={refresh}
          disabled={loading || saving}
        >
          <RefreshCw size={16} />
          Refresh data
        </button>
      </div>

      <div className="admin-demo-notice">
        <ShieldCheck size={19} />
        Portfolio simulation. Priority scores are
        demonstration rules, not emergency triage advice.
      </div>

      {error && (
        <div className="admin-error" role="alert">
          {error}
        </div>
      )}

      <div className="admin-stats">
        {cards.map(({ label, value, icon: Icon }) => (
          <article className="admin-stat" key={label}>
            <Icon size={20} />
            <span>{label}</span>
            <strong>{value ?? '--'}</strong>
          </article>
        ))}
      </div>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span className="admin-kicker">01 / GEOSPATIAL VIEW</span>
            <h2>Incident map</h2>
          </div>

          <small>
            {updatedAt ? `Updated ${updatedAt}` : 'Loading data'}
          </small>
        </div>

        <AdminIncidentMap
          incidents={incidents}
          selectedId={selectedId}
          onSelect={selectIncident}
        />

        <div className="admin-map-legend">
          {['CRITICAL', 'HIGH', 'MODERATE', 'LOW'].map(level => (
            <span key={level}>
              <i className={`priority-dot ${level.toLowerCase()}`} />
              {formatIncidentLabel(level)}
            </span>
          ))}
        </div>

        <p className="admin-muted">
          Map displays incidents with coordinates on the
          current filtered page.
        </p>
      </section>

      <div className="admin-workspace">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-kicker">02 / PRIORITY ENGINE</span>
              <h2>Incident queue</h2>
            </div>

            <small>{queue?.totalElements ?? 0} records</small>
          </div>

          <form
            className="admin-search"
            onSubmit={event => {
              event.preventDefault()
              setLoading(true)
              setError('')
              setPage(0)
              setSearch(searchInput.trim())
              setRevision(v => v + 1)
            }}
          >
            <input
              aria-label="Search incidents"
              placeholder="Title, reference or location"
              value={searchInput}
              maxLength={200}
              onChange={e => setSearchInput(e.target.value)}
            />

            <button className="admin-button"
              type="submit" aria-label="Search">
              <Search size={17} />
            </button>
          </form>

          <div className="admin-filters">
            <select
              aria-label="Filter by status"
              value={status}
              onChange={e => {
                setLoading(true)
                setError('')
                setPage(0)
                setStatus(e.target.value as IncidentStatus | '')
              }}
            >
              <option value="">All statuses</option>
              {incidentStatuses.map(item => (
                <option key={item} value={item}>
                  {formatIncidentLabel(item)}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by category"
              value={category}
              onChange={e => {
                setLoading(true)
                setError('')
                setPage(0)
                setCategory(e.target.value as IncidentCategory | '')
              }}
            >
              <option value="">All categories</option>
              {incidentCategories.map(item => (
                <option key={item} value={item}>
                  {formatIncidentLabel(item)}
                </option>
              ))}
            </select>
          </div>

          {loading && <p className="admin-muted">Loading incidents...</p>}

          {!loading && incidents.length === 0 && (
            <p className="admin-empty">No matching incidents.</p>
          )}

          <div className="admin-queue">
            {incidents.map(({ incident, priority }, index) => (
              <button
                key={incident.id}
                disabled={saving || loading}
                onClick={() => selectIncident(incident.id)}
                className={
                  'admin-queue-item' +
                  (selectedId === incident.id ? ' selected' : '')
                }
              >
                <div className="admin-queue-top">
                  <small>#{page * 20 + index + 1}</small>

                  <span className={
                    `admin-priority ${priority.level.toLowerCase()}`
                  }>
                    {priority.level} / {priority.score.toFixed(1)}
                  </span>
                </div>

                <strong>{incident.title}</strong>

                <span className="admin-location">
                  <MapPin size={14} />
                  {incident.locationAddress}
                </span>

                <div className="admin-score-track">
                  <div
                    className={priority.level.toLowerCase()}
                    style={{ width: `${priority.score}%` }}
                  />
                </div>

                <div className="admin-queue-footer">
                  <span>{formatIncidentLabel(incident.status)}</span>
                  <span>Severity {incident.severity}/10</span>
                </div>
              </button>
            ))}
          </div>

          {queue && queue.totalPages > 1 && (
            <div className="admin-pagination">
              <button className="admin-button"
                disabled={queue.first || loading}
                onClick={() => {
                  setLoading(true)
                  setPage(p => p - 1)
                }}>
                Previous
              </button>

              <small>{page + 1} / {queue.totalPages}</small>

              <button className="admin-button"
                disabled={queue.last || loading}
                onClick={() => {
                  setLoading(true)
                  setPage(p => p + 1)
                }}>
                Next
              </button>
            </div>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-kicker">03 / INCIDENT CONTROL</span>
              <h2>Incident details</h2>
            </div>

            {selectedId !== null && (
              <button
                className="admin-button"
                aria-label="Close details"
                disabled={saving}
                onClick={() => {
                  setSelectedId(null)
                  setDetail(null)
                  setHistory(null)
                  setDetailLoading(false)
                  setDetailError('')
                  setSuccess('')
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {selectedId === null && (
            <div className="admin-empty">
              <MapPin size={28} />
              Select an incident from the map or queue.
            </div>
          )}

          {detailLoading && (
            <p className="admin-muted">Loading incident details...</p>
          )}

          {detailError && (
            <div className="admin-error" role="alert">
              {detailError}
            </div>
          )}

          {success && (
            <div className="admin-success" role="status">
              {success}
            </div>
          )}

          {detail && (
            <div className="admin-detail">
              <small className="admin-reference">
                {detail.incident.referenceCode}
              </small>

              <h2>{detail.incident.title}</h2>

              <span className="admin-status">
                {formatIncidentLabel(detail.incident.status)}
              </span>

              <p>{detail.incident.description}</p>

              <div className="admin-location">
                <MapPin size={16} />
                {detail.incident.locationAddress}
              </div>

              <div className="admin-location">
                <Clock size={16} />
                {formatIncidentDate(detail.incident.createdAt)}
              </div>

              <div className="admin-breakdown">
                <span className="admin-kicker">EXPLAINABLE PRIORITY</span>

                <strong className="admin-score">
                  {detail.priority.score.toFixed(1)}
                  <small> / 100</small>
                </strong>

                {[
                  ['Severity', detail.priority.severityContribution, 60],
                  ['Waiting time', detail.priority.waitingContribution, 25],
                  ['Category', detail.priority.categoryContribution, 15],
                ].map(([label, value, max]) => (
                  <div key={String(label)} className="admin-factor">
                    <div>
                      <span>{label}</span>
                      <strong>{Number(value).toFixed(1)} / {max}</strong>
                    </div>

                    <div className="admin-score-track">
                      <div style={{
                        width: `${Number(value) / Number(max) * 100}%`,
                      }} />
                    </div>
                  </div>
                ))}
              </div>

              {(
                detail.incident.status === 'REPORTED' ||
                detail.incident.status === 'RESOLVED'
              ) && (
                <div className="admin-actions">
                  <label htmlFor="admin-reason">Decision reason</label>

                  <textarea
                    id="admin-reason"
                    value={message}
                    maxLength={1000}
                    disabled={saving}
                    placeholder="Record the reason for this decision..."
                    onChange={e => setMessage(e.target.value)}
                  />

                  <div className="admin-action-buttons">
                    {detail.incident.status === 'REPORTED' ? (
                      <>
                        <button
                          className="admin-button primary"
                          disabled={saving || detailLoading}
                          onClick={() => updateStatus('VERIFIED')}
                        >
                          Verify incident
                        </button>

                        <button
                          className="admin-button danger"
                          disabled={saving || detailLoading}
                          onClick={() => updateStatus('REJECTED')}
                        >
                          Reject incident
                        </button>
                      </>
                    ) : (
                      <button
                        className="admin-button primary"
                        disabled={saving || detailLoading}
                        onClick={() => updateStatus('CLOSED')}
                      >
                        Close incident
                      </button>
                    )}
                  </div>
                </div>
              )}

              {accessToken && !detailLoading && (
                <SmartDispatch
                  key={`${detail.incident.id}:${detail.incident.version}:${revision}`}
                  incident={detail.incident}
                  token={accessToken}
                  disabled={saving}
                  onBusy={setSaving}
                  onAssigned={() => {
                    setSuccess('Responder assigned successfully.')
                    refresh()
                  }}
                />
              )}

              <div className="admin-history">
                <h3>Incident history</h3>

                {history?.content.map(update => (
                  <article key={update.id}>
                    <strong>
                      {formatIncidentLabel(update.newStatus)}
                    </strong>

                    <small>{formatIncidentDate(update.createdAt)}</small>
                    <p>{update.message}</p>
                  </article>
                ))}

                {history && history.totalPages > 1 && (
                  <div className="admin-pagination">
                    <button className="admin-button"
                      disabled={history.first || detailLoading || saving}
                      onClick={() => {
                        setDetailLoading(true)
                        setHistoryPage(p => p - 1)
                      }}>
                      Previous
                    </button>

                    <button className="admin-button"
                      disabled={history.last || detailLoading || saving}
                      onClick={() => {
                        setDetailLoading(true)
                        setHistoryPage(p => p + 1)
                      }}>
                      Next
                    </button>
                  </div>
                )}
              </div>

              <small className="admin-muted">
                Record version: {detail.incident.version}
              </small>
            </div>
          )}
        </section>
      </div>
    </section>
  )
}
