import { useEffect } from 'react'

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Tooltip,
  useMap,
} from 'react-leaflet'

import type { LatLngTuple } from 'leaflet'
import type { AdminIncident } from '../../types/admin'

import 'leaflet/dist/leaflet.css'

interface Props {
  incidents: AdminIncident[]
  selectedId: number | null
  onSelect: (id: number) => void
}

function MapViewport({ incidents, selectedId }: Props) {
  const map = useMap()

  useEffect(() => {
    const selected = incidents.find(
      item => item.incident.id === selectedId,
    )

    if (
      selected &&
      selected.incident.latitude !== null &&
      selected.incident.longitude !== null
    ) {
      map.flyTo([
        selected.incident.latitude,
        selected.incident.longitude,
      ], 12)
      return
    }

    const points: LatLngTuple[] = []

    incidents.forEach(({ incident }) => {
      if (
        incident.latitude !== null &&
        incident.longitude !== null
      ) {
        points.push([
          incident.latitude,
          incident.longitude,
        ])
      }
    })

    if (points.length > 0) {
      map.fitBounds(points, {
        padding: [40, 40],
        maxZoom: 12,
      })
    }
  }, [map, incidents, selectedId])

  return null
}

const colors = {
  CRITICAL: '#b62c32',
  HIGH: '#b96a24',
  MODERATE: '#d89b36',
  LOW: '#347653',
}

export default function AdminIncidentMap(props: Props) {
  const { incidents, selectedId, onSelect } = props

  return (
    <div className="admin-map">
      <MapContainer
        center={[22.5, 79]}
        zoom={5}
        scrollWheelZoom={false}
        style={{ height: '360px', width: '100%' }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapViewport {...props} />

        {incidents.map(({ incident, priority }) => {
          if (
            incident.latitude === null ||
            incident.longitude === null
          ) return null

          const color = colors[priority.level]

          return (
            <CircleMarker
              key={incident.id}
              center={[
                incident.latitude,
                incident.longitude,
              ]}
              radius={selectedId === incident.id ? 13 : 9}
              pathOptions={{
                color: '#ffffff',
                weight: 3,
                fillColor: color,
                fillOpacity: 0.95,
              }}
              eventHandlers={{
                click: () => onSelect(incident.id),
              }}
            >
              <Tooltip>
                {incident.title} | {priority.score}/100
              </Tooltip>
            </CircleMarker>
          )
        })}
      </MapContainer>
    </div>
  )
}
