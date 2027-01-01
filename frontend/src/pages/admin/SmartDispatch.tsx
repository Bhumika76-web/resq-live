import { useEffect, useState } from 'react'
import axios from 'axios'
import { dispatchService } from '../../services/dispatchService'
import type { Assignment, Recommendation } from '../../types/dispatch'
import { formatIncidentDate, formatIncidentLabel } from '../../types/incident'
import type { Incident } from '../../types/incident'
import '../../styles/dispatch.css'

interface Props {
  incident: Incident
  token: string
  disabled: boolean
  onBusy: (busy: boolean) => void
  onAssigned: () => void
}
function errorText(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 409) return 'Incident or responder changed. Refresh the dashboard before retrying.'
    if (error.response?.status === 401) return 'Session expired. Sign in again.'
    return error.response?.data?.message || 'Dispatch request failed. Refresh and retry.'
  }
  return 'Dispatch request failed.'
}
export default function SmartDispatch({ incident, token, disabled, onBusy, onAssigned }: Props) {
  const verified = incident.status === 'VERIFIED'
  const assigned = ['ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].includes(incident.status)
  const hasLocation = incident.latitude !== null && incident.longitude !== null
  const [recommendations, setRecommendations] = useState<Recommendation[] | null>(null)
  const [assignment, setAssignment] = useState<Assignment | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [conflict, setConflict] = useState(false)
  useEffect(() => {
    let active = true
    if (verified && hasLocation) {
      dispatchService.recommend(token, incident.id).then(data => {
        if (active) setRecommendations(data)
      }).catch(e => { if (active) setError(errorText(e)) })
    } else if (assigned) {
      dispatchService.get(token, incident.id).then(data => {
        if (active) setAssignment(data)
      }).catch(e => { if (active) setError(errorText(e)) })
    }
    return () => { active = false }
  }, [token, incident.id, verified, assigned, hasLocation])
  const choice = recommendations?.find(r => r.responderId === selected)
  async function confirm() {
    if (!choice || disabled || submitting || conflict) return
    setSubmitting(true)
    onBusy(true)
    setError('')
    try {
      await dispatchService.assign(token, incident.id, choice.responderId, incident.version)
      onAssigned()
    } catch (e) {
      setError(errorText(e))
      // A timeout can occur after a successful commit. Require refresh before retrying.
      setConflict(true)
    } finally {
      setSubmitting(false)
      onBusy(false)
    }
  }
  if (!verified && !assigned) return null
  return <section className="dispatch-panel" aria-label="Smart dispatch">
    <span className="admin-kicker">04 / SMART DISPATCH</span>
    <h3>{verified ? 'Recommended responders' : 'Assigned responder'}</h3>
    {error && <div className="admin-error" role="alert">{error}</div>}
    {verified && !hasLocation && <p className="admin-muted">Geographical coordinates are required before dispatch.</p>}
    {verified && hasLocation && !recommendations && !error && <p role="status">Finding eligible responders...</p>}
    {verified && recommendations?.length === 0 && <p className="admin-muted">No eligible responders. Refresh after availability changes.</p>}
    {verified && recommendations?.map((r, index) => <article className="dispatch-candidate" key={r.responderId}>
      <div className="dispatch-top"><div><small>RANK {index + 1}</small><h4>{r.fullName}</h4></div><strong>{r.matching.score.toFixed(2)} / 100</strong></div>
      <p>{r.matching.distanceKm.toFixed(2)} km straight-line distance · {r.activeAssignments}/{r.maxActiveAssignments} active tasks</p>
      <p>Simulated coordinates: {r.latitude.toFixed(5)}, {r.longitude.toFixed(5)} · Readiness {r.readinessScore}%</p>
      {([
        ['Proximity', r.matching.proximityContribution, 40],
        ['Specialization', r.matching.specializationContribution, 30],
        ['Capacity', r.matching.workloadContribution, 20],
        ['Readiness', r.matching.readinessContribution, 10],
      ] as const).map(([label, value, max]) => <div className="admin-factor" key={label}>
        <div><span>{label}</span><strong>{value.toFixed(1)} / {max}</strong></div>
        <div className="admin-score-track"><div style={{ width: `${Math.max(0, Math.min(100, value / max * 100))}%` }} /></div>
      </div>)}
      <button className="admin-button" aria-pressed={selected === r.responderId} disabled={disabled || submitting || conflict} onClick={() => setSelected(r.responderId)}>{selected === r.responderId ? 'Selected' : 'Select responder'}</button>
    </article>)}
    {verified && choice && <div className="dispatch-confirm">
      <p>Assign <strong>{choice.fullName}</strong> to {incident.title}?</p>
      <div className="admin-action-buttons">
        <button className="admin-button primary" disabled={disabled || submitting || conflict} onClick={confirm}>{submitting ? 'Assigning...' : 'Confirm assignment'}</button>
        <button className="admin-button" disabled={submitting} onClick={() => setSelected(null)}>Cancel</button>
      </div>
    </div>}
    {assigned && !assignment && !error && <p role="status">Loading assignment...</p>}
    {assigned && assignment && <div className="dispatch-candidate">
      <div className="dispatch-top"><h4>{assignment.responderName}</h4><strong>{assignment.matchingScore.toFixed(2)} / 100</strong></div>
      <span className="admin-status">{formatIncidentLabel(assignment.status)}</span>
      <p>Assignment #{assignment.id} · {assignment.distanceKm.toFixed(2)} km</p>
      <p>Assigned {formatIncidentDate(assignment.assignedAt)}</p>
    </div>}
    <small className="admin-muted">Simulation only. Scores support administrator decisions; they are not emergency dispatch advice.</small>
  </section>
}
