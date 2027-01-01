import { useState, useRef, useEffect } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  MapPin,
  LocateFixed,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { incidentService } from '../../services/incidentService'
import { parseApiError } from '../../utils/apiError'
import AddressSearch from '../../components/map/AddressSearch'
import LocationPicker from '../../components/map/LocationPicker'
import type { Coordinates } from '../../components/map/LocationPicker'
import {
  incidentCategories,
  formatIncidentLabel,
} from '../../types/incident'
import type { IncidentCategory } from '../../types/incident'
import '../../styles/incidents.css'

export default function ReportIncidentPage() {
  const { accessToken } = useAuth()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<IncidentCategory>('FLOOD')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState(5)
  const [address, setAddress] = useState('')
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null)
  const [accuracy, setAccuracy] = useState<number | null>(null)
  const [locationConfirmed, setLocationConfirmed] = useState(false)
  const [locationSource, setLocationSource] =
    useState<'automatic' | 'manual' | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')
  const [locationError, setLocationError] = useState('')
  const [fieldErrors, setFieldErrors] =
    useState<Record<string, string>>({})

  const locationRequest = useRef(0)

  useEffect(() => {
    return () => {
      locationRequest.current += 1
    }
  }, [])

  const priority = severity <= 3 ? 'LOW'
    : severity <= 6 ? 'MODERATE'
    : severity <= 8 ? 'HIGH' : 'CRITICAL'

  function clearLocation() {
    locationRequest.current += 1
    setCoordinates(null)
    setAccuracy(null)
    setLocationConfirmed(false)
    setLocationSource(null)
    setLocationError('')
    setLocating(false)
  }

  function selectLocation(value: Coordinates) {
    locationRequest.current += 1
    setCoordinates(value)
    setAccuracy(null)
    setLocationSource('manual')
    setLocationConfirmed(true)
    setLocationError('')
    setLocating(false)
  }

  function locate() {
    clearLocation()

    if (!navigator.geolocation) {
      setLocationError(
        'Location services are unavailable. Select a point manually.'
      )
      return
    }

    const requestId = ++locationRequest.current
    setLocating(true)

    navigator.geolocation.getCurrentPosition(
      position => {
        if (requestId !== locationRequest.current) return

        setCoordinates([
          Number(position.coords.latitude.toFixed(6)),
          Number(position.coords.longitude.toFixed(6)),
        ])

        setAccuracy(position.coords.accuracy)
        setLocationSource('automatic')
        setLocationConfirmed(false)
        setLocating(false)
      },
      exception => {
        if (requestId !== locationRequest.current) return

        const messages: Record<number, string> = {
          1: 'Location permission denied. Allow location access or select the map manually.',
          2: 'Your device could not determine its location. Select the map manually.',
          3: 'Location request timed out. Retry or select the map manually.',
        }

        setLocationError(
          messages[exception.code] ?? 'Unable to detect your location.'
        )
        setLocating(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      },
    )
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || locating || !accessToken) return

    setError('')
    setFieldErrors({})

    if (title.trim().length < 5 ||
        description.trim().length < 10 ||
        address.trim().length < 5) {
      setError('Please provide sufficient incident and location details.')
      return
    }

    if (coordinates && (!locationConfirmed || (accuracy !== null && accuracy > 100))) {
      setLocationError(
        'Confirm the detected location, correct it on the map, or clear it.'
      )
      return
    }

    setSubmitting(true)

    try {
      const incident = await incidentService.create(accessToken, {
        title: title.trim(),
        category,
        description: description.trim(),
        severity,
        locationAddress: address.trim(),
        ...(coordinates ? {
          latitude: coordinates[0],
          longitude: coordinates[1],
        } : {}),
      })

      navigate(`/citizen/incidents/${incident.id}`, {
        replace: true,
        state: { submitted: true },
      })
    } catch (exception) {
      const parsed = parseApiError(exception)
      setError(parsed.message)
      setFieldErrors(parsed.fieldErrors)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="incident-workspace">
      <header className="incident-heading">
        <span className="incident-kicker">FIELD REPORT / 01</span>
        <h1>Report an incident.</h1>
        <p>Provide clear information about the simulated emergency.</p>
      </header>

      <div className="incident-notice">
        <ShieldCheck size={20} />
        This is a demonstration network, not a real emergency dispatch service.
        For real emergencies, call 112.
      </div>

      <form onSubmit={submit} className="incident-form" aria-busy={submitting}>
        {error && <div className="incident-error" role="alert">{error}</div>}

        <section className="incident-panel">
          <span className="incident-kicker">01 / INCIDENT INFORMATION</span>
          <h2>What happened?</h2>

          <label className="incident-field">
            Incident title
            <input required minLength={5} maxLength={150}
              value={title} onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Flood response exercise" />
            {fieldErrors.title && <small role="alert">{fieldErrors.title}</small>}
          </label>

          <label className="incident-field">
            Incident category
            <select value={category}
              onChange={e => setCategory(e.target.value as IncidentCategory)}>
              {incidentCategories.map(item => (
                <option key={item} value={item}>
                  {formatIncidentLabel(item)}
                </option>
              ))}
            </select>
          </label>

          <label className="incident-field">
            Description
            <textarea required minLength={10} maxLength={5000} rows={5}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe the situation and any assistance needed." />
            <span className="incident-counter">{description.length}/5000</span>
            {fieldErrors.description && <small role="alert">{fieldErrors.description}</small>}
          </label>

          <label className="incident-field">
            <span className="severity-heading">
              Estimated severity
              <strong className={`severity-label severity-${priority.toLowerCase()}`}>
                {severity}/10 - {priority}
              </strong>
            </span>
            <input type="range" min={1} max={10} value={severity}
              onChange={e => setSeverity(Number(e.target.value))} />
            <span className="severity-scale">
              <span>Low</span><span>Critical</span>
            </span>
          </label>
        </section>

        <section className="incident-panel">
          <span className="incident-kicker">02 / INCIDENT LOCATION</span>
          <h2>Where did it happen?</h2>

          <label className="incident-field">
            Location address
            <input required minLength={5} maxLength={500}
              value={address} onChange={e => setAddress(e.target.value)}
              placeholder="Area, street, city or nearby landmark" />
            {fieldErrors.locationAddress && <small role="alert">{fieldErrors.locationAddress}</small>}
          </label>

          <AddressSearch
            address={address}
            disabled={submitting}
            onSelect={(selectedAddress, selectedCoordinates) => {
              setAddress(selectedAddress)
              selectLocation(selectedCoordinates)
              setLocationConfirmed(false)
            }}
          />

          <div className="incident-map-toolbar">
            <span><MapPin size={16} /> Optional map coordinates</span>
            <button type="button" className="incident-secondary"
              onClick={locate} disabled={locating || submitting}>
              <LocateFixed size={16} />
              {locating ? 'Locating...' : 'Use my location'}
            </button>
          </div>

          <p className="location-help">
            Use automatic detection only if you are at the incident location.
            Otherwise, select the incident location manually on the map.
          </p>

          {locationError && (
            <div className="incident-error" role="alert">
              {locationError}
            </div>
          )}

          {locationSource === 'automatic' && accuracy !== null && (
            <div className={`location-feedback ${
              accuracy > 100 ? 'location-warning' : 'location-info'
            }`} role="status">
              {accuracy > 100
                ? <AlertTriangle size={20} />
                : <MapPin size={20} />}

              <div>
                <strong>
                  Estimated accuracy: {Math.ceil(accuracy).toLocaleString()} metres
                </strong>
                <p>
                  {accuracy > 100
                    ? 'Automatic location is too inaccurate. Search your address, select the correct map position, or clear the location.'
                    : 'Location detected. Verify that the pin matches the actual incident location.'}
                </p>
              </div>
            </div>
          )}

          <LocationPicker
            value={coordinates}
            accuracy={accuracy}
            onChange={value => {
              if (!submitting) selectLocation(value)
            }}
          />

          <div className="incident-map-toolbar">
            <span className="coordinate-text">
              {coordinates
                ? `${coordinates[0].toFixed(6)}, ${coordinates[1].toFixed(6)}`
                : 'Click the map to select a location.'}
            </span>

            {coordinates && (
              <button type="button" className="incident-secondary"
                disabled={submitting}
                onClick={clearLocation}>Clear</button>
            )}
          </div>

          {coordinates && (accuracy === null || accuracy <= 100) &&
            !locationConfirmed && (
              <button
                type="button"
                className="incident-primary"
                disabled={submitting}
                onClick={() => {
                  setLocationConfirmed(true)
                  setLocationError('')
                }}>
                <CheckCircle2 size={17} />
                Confirm incident location
              </button>
          )}

          {coordinates && locationConfirmed && (
            <div className="location-feedback location-info" role="status">
              <CheckCircle2 size={19} />
              <div>
                <strong>
                  {locationSource === 'manual'
                    ? 'Location selected manually'
                    : 'Location confirmed'}
                </strong>
                <p>Ensure the address matches the selected map position.</p>
              </div>
            </div>
          )}
        </section>

        <button type="submit" className="incident-submit"
          disabled={submitting || locating}>
          {submitting ? 'Submitting report...' : 'Submit incident report'}
          <ArrowRight size={19} />
        </button>
      </form>
    </section>
  )
}

