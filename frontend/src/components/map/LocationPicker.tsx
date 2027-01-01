import {
  MapContainer,
  TileLayer,
  Circle,
  CircleMarker,
  useMapEvents,
  useMap,
} from 'react-leaflet'
import { useEffect } from 'react'
import 'leaflet/dist/leaflet.css'

export type Coordinates = [number, number]

interface Props {
  value: Coordinates | null
  accuracy?: number | null
  onChange: (value: Coordinates) => void
}

function MapSelection({ value, accuracy, onChange }: Props) {
  const map = useMap()

  useMapEvents({
    click(event) {
      onChange([
        Number(event.latlng.lat.toFixed(6)),
        Number(event.latlng.lng.toFixed(6)),
      ])
    },
  })

  useEffect(() => {
    if (!value) return

    if (accuracy != null && accuracy > 0) {
      const zoom = accuracy > 10000 ? 8
        : accuracy > 1000 ? 11
        : accuracy > 100 ? 14 : 17

      map.setView(value, zoom)
    } else {
      map.setView(value, Math.max(map.getZoom(), 15))
    }
  }, [map, value, accuracy])

  if (!value) return null

  return (
    <>
      {accuracy != null && accuracy > 0 && (
        <Circle
          center={value}
          radius={accuracy}
          interactive={false}
          pathOptions={{
            color: '#347653',
            fillColor: '#347653',
            fillOpacity: 0.12,
            weight: 1,
            dashArray: '5 5',
          }}
        />
      )}

      <CircleMarker
        center={value}
        radius={9}
        interactive={false}
        pathOptions={{
          color: '#b62c32',
          fillColor: '#b62c32',
          fillOpacity: 0.9,
        }}
      />
    </>
  )
}

export default function LocationPicker(props: Props) {
  return (
    <div className="location-picker">
      <MapContainer
        center={props.value ?? [22.5, 79]}
        zoom={5}
        scrollWheelZoom={false}
        style={{ height: 340, width: '100%' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapSelection {...props} />
      </MapContainer>
    </div>
  )
}
