import { useState } from 'react'
import { Search, MapPin } from 'lucide-react'
import { geocodingService } from '../../services/geocodingService'
import type { GeocodingResult } from '../../services/geocodingService'
import type { Coordinates } from './LocationPicker'

interface Props {
  address: string
  disabled?: boolean
  onSelect: (address: string, coordinates: Coordinates) => void
}

export default function AddressSearch({
  address,
  disabled,
  onSelect,
}: Props) {
  const [results, setResults] = useState<GeocodingResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function search() {
    if (loading || disabled) return

    setError('')
    setResults([])

    if (address.trim().length < 3) {
      setError('Enter a city, area or landmark first.')
      return
    }

    setLoading(true)

    try {
      const matches = await geocodingService.search(address)
      setResults(matches)

      if (matches.length === 0) {
        setError('No matching locations. Try adding your city or district.')
      }
    } catch {
      setError('Address search unavailable. Select the map manually.')
    } finally {
      setLoading(false)
    }
  }

  function select(result: GeocodingResult) {
    const latitude = Number(result.lat)
    const longitude = Number(result.lon)

    if (!Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        Math.abs(latitude) > 90 ||
        Math.abs(longitude) > 180) {
      setError('Invalid location result.')
      return
    }

    onSelect(result.display_name.slice(0, 500), [
      Number(latitude.toFixed(6)),
      Number(longitude.toFixed(6)),
    ])

    setResults([])
    setError('')
  }

  return (
    <div className="address-search">
      <button
        type="button"
        className="incident-secondary"
        disabled={loading || disabled}
        onClick={search}>
        <Search size={17} />
        {loading ? 'Searching...' : 'Search address'}
      </button>

      {error && (
        <div className="incident-error" role="alert">{error}</div>
      )}

      {results.length > 0 && (
        <div className="address-results">
          <span className="incident-kicker">SELECT MATCHING LOCATION</span>

          {results.map((result, index) => (
            <button
              type="button"
              className="address-result"
              key={`${result.lat}-${result.lon}-${index}`}
              disabled={disabled}
              onClick={() => select(result)}>
              <MapPin size={19} />
              <span>{result.display_name}</span>
            </button>
          ))}

          <small>Search data: OpenStreetMap contributors</small>
        </div>
      )}
    </div>
  )
}
