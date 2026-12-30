
import { useState } from 'react'
import { ArrowUpRight, LocateFixed } from 'lucide-react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

const incidents = [
  {
    id: 'RQ-001',
    title: 'Flood response exercise',
    position: [27.19, 78.03] as [number, number],
    severity: 'High priority',
    color: '#b62c32',
  },
  {
    id: 'RQ-002',
    title: 'Medical assistance exercise',
    position: [27.16, 78.05] as [number, number],
    severity: 'Moderate',
    color: '#d89b36',
  },
  {
    id: 'RQ-003',
    title: 'Relief coordination point',
    position: [27.21, 78.08] as [number, number],
    severity: 'Resource',
    color: '#347653',
  },
]

type Incident = (typeof incidents)[number]

function MapControls({
  selected,
  onSelect,
}: {
  selected: string | null
  onSelect: (id: string | null) => void
}) {
  const map = useMap()

  function focusIncident(incident: Incident) {
    onSelect(incident.id)
    map.setView(incident.position, 14)
  }

  function resetMap() {
    onSelect(null)
    map.setView([27.185, 78.045], 12)
  }

  return (
    <div className="response-controls">
      <button
        type="button"
        className="map-reset"
        onClick={resetMap}
        aria-label="Reset map view"
        title="Reset map view"
      >
        <LocateFixed size={18} />
      </button>

      <div className="incident-feed">
        {incidents.map((incident) => (
          <button
            type="button"
            key={incident.id}
            className={`incident-row ${
              selected === incident.id ? 'is-selected' : ''
            }`}
            aria-pressed={selected === incident.id}
            onClick={() => focusIncident(incident)}
          >
            <span
              className="incident-indicator"
              style={{ backgroundColor: incident.color }}
            />

            <span className="incident-information">
              <strong>{incident.title}</strong>
              <small>
                {incident.id} · {incident.severity}
              </small>
            </span>

            <ArrowUpRight size={16} />
          </button>
        ))}
      </div>
    </div>
  )
}

export default function IncidentMap() {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <section
      className="incident-map response-console"
      id="live-map"
      aria-label="Demonstration incident map"
    >
      <div className="console-header">
        <div>
          <span className="console-kicker">
            FIELD INTELLIGENCE / AGRA
          </span>
          <h2>Response overview</h2>
        </div>

        <span className="console-status">
          <span className="status-dot" />
          SIMULATION
        </span>
      </div>

      <MapContainer
        center={[27.185, 78.045]}
        zoom={12}
        scrollWheelZoom={false}
        className="leaflet-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {incidents.map((incident) => (
          <CircleMarker
            key={incident.id}
            center={incident.position}
            radius={selected === incident.id ? 13 : 9}
            pathOptions={{
              color: '#ffffff',
              weight: 2,
              fillColor: incident.color,
              fillOpacity: 1,
            }}
            eventHandlers={{
              click: () => setSelected(incident.id),
            }}
          >
            <Popup>
              <strong>{incident.title}</strong>
              <p>{incident.id} · {incident.severity}</p>
              <small>Simulated incident — not a real emergency</small>
            </Popup>
          </CircleMarker>
        ))}

        <MapControls
          selected={selected}
          onSelect={setSelected}
        />
      </MapContainer>

      <div className="map-legend">
        <span><i className="legend-high" /> High priority</span>
        <span><i className="legend-moderate" /> Moderate</span>
        <span><i className="legend-resource" /> Resources</span>
      </div>
    </section>
  )
}
