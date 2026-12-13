import { useState, useEffect } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Popup,
  CircleMarker,
  useMapEvents
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

/* ---------- Fix default marker icons ---------- */
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
})

const startIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
})

const endIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
})

const DEFAULT_CENTER = [19.0760, 72.8777]
const API = 'http://localhost:5000/api'

/* ---------- Reverse geocoding via Nominatim ---------- */
async function reverseGeocode(lat, lng) {
  try {
    const url =
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2` +
      `&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`

    const res = await fetch(url, {
      headers: { Accept: 'application/json' }
    })

    if (!res.ok) throw new Error(`Nominatim ${res.status}`)

    const data = await res.json()
    if (!data || !data.display_name) return 'Unknown location'

    const parts = data.display_name.split(',').slice(0, 3).join(',')
    return parts.trim()
  } catch (err) {
    console.error('Reverse geocode failed:', err)
    return 'Unknown location'
  }
}

function MapClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng)
    }
  })
  return null
}

function severityColor(severity) {
  switch (severity) {
    case 'critical': return '#b02a2a'
    case 'high':     return '#e05151'
    case 'medium':   return '#e3a13a'
    case 'low':      return '#4aa8d8'
    default:         return '#8a98a6'
  }
}

export default function Routes() {
  const [mode, setMode] = useState('start')
  const [start, setStart] = useState(null)
  const [end, setEnd] = useState(null)
  const [floods, setFloods] = useState([])
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [geocoding, setGeocoding] = useState(false)

  /* ---------- Load floods once ---------- */
  useEffect(() => {
    fetch(`${API}/floods`)
      .then((r) => r.json())
      .then((d) => setFloods(d.floods || []))
      .catch(() => {})
  }, [])

  /* ---------- Map click handler ---------- */
  async function handlePick(lat, lng) {
    setError('')
    setResult(null)
    setGeocoding(true)

    const label = await reverseGeocode(lat, lng)

    setGeocoding(false)

    if (mode === 'start') {
      setStart({ lat, lng, label })
      setMode('end')
    } else {
      setEnd({ lat, lng, label })
    }
  }

  /* ---------- Reset ---------- */
  function resetPicks() {
    setStart(null)
    setEnd(null)
    setMode('start')
    setResult(null)
    setError('')
  }

  /* ---------- Find route ---------- */
  async function findRoute() {
    if (!start || !end) {
      setError('Pick a starting point and destination on the map first.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      // UPDATED: Now uses POST to match your backend route.js
      const res = await fetch(`${API}/route`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startLat: start.lat,
          startLng: start.lng,
          endLat: end.lat,
          endLng: end.lng
        })
      })
      
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Could not compute a route.')
        return
      }

      setResult(data)
    } catch (err) {
      console.error('Route check failed:', err)
      setError('Could not connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  /* ---------- Route color by safety ---------- */
  const routeColor = result
    ? result.isSafe
      ? result.isLonger ? '#1c9c6e' : '#147e88' // Green if longer detour, Teal if normal safe route
      : '#e05151' // Red if unsafe
    : '#888'

  return (
    <section className="full-page-card">
      <div className="panel-heading">
        <div>
          <h3>Safe Route Planner</h3>
          <p>
            Pick your start and destination on the map. FloodPath checks the
            route against reported flood zones.
          </p>
        </div>
        <button className="primary-button" onClick={resetPicks} type="button">
          ↻ Reset
        </button>
      </div>

      {/* ---------- Address boxes ---------- */}
      <div className="route-addresses">
        <div className="route-address-box">
          <span className="route-address-dot start-dot">A</span>
          <input
            type="text"
            className="route-address-input"
            value={start ? start.label : ''}
            placeholder={
              geocoding && mode === 'start'
                ? 'Looking up address…'
                : 'Click the map to set starting point'
            }
            readOnly
          />
        </div>

        <div className="route-address-box">
          <span className="route-address-dot end-dot">B</span>
          <input
            type="text"
            className="route-address-input"
            value={end ? end.label : ''}
            placeholder={
              geocoding && mode === 'end'
                ? 'Looking up address…'
                : 'Click the map to set destination'
            }
            readOnly
          />
        </div>
      </div>

      {/* ---------- Error banner ---------- */}
      {error && (
        <div className="report-banner report-banner-error" role="alert">
          ⚠ {error}
        </div>
      )}

      {/* ---------- Result banner ---------- */}
      {result && (
        <div
          className={
            'report-banner ' +
            (result.isSafe ? 'report-banner-success' : 'report-banner-error')
          }
          role="status"
        >
          {result.isSafe ? '✓ ' : '⚠ '}
          {result.message}

          {/* Show distance and time from OSRM response */}
          {result.route && result.route.distance && (
            <span style={{ marginLeft: 12, opacity: 0.85 }}>
              · {(result.route.distance / 1000).toFixed(1)} km ·{' '}
              {Math.round(result.route.duration / 60)} min
            </span>
          )}

          {/* Show if it's a longer detour */}
          {result.isLonger && result.extraDistance > 0 && (
            <span
              style={{
                display: 'block',
                marginTop: 6,
                fontSize: 11.5,
                opacity: 0.9,
                fontWeight: 600
              }}
            >
              The usual fastest route is flooded. This safe alternative is{' '}
              {result.extraDistance} km longer.
            </span>
          )}
        </div>
      )}

      {/* ---------- Instruction chip ---------- */}
      <div className="route-instruction">
        {mode === 'start' && !start && '📍 Click the map to set your starting point'}
        {mode === 'end' && !end && '🎯 Click the map to set your destination'}
        {mode === 'start' && start && '📍 Click to change starting point'}
        {mode === 'end' && end && '🎯 Click to change destination'}
      </div>

      {/* ---------- Map ---------- */}
      <div className="route-map">
        <MapContainer
          center={start ? [start.lat, start.lng] : DEFAULT_CENTER}
          zoom={12}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap"
          />

          <MapClickHandler onPick={handlePick} />

          {/* Flood markers */}
          {floods
            .filter((f) => f.latitude != null && f.longitude != null)
            .map((f) => (
              <CircleMarker
                key={f.id}
                center={[Number(f.latitude), Number(f.longitude)]}
                radius={10}
                pathOptions={{
                  color: severityColor(f.severity),
                  fillColor: severityColor(f.severity),
                  fillOpacity: 0.5,
                  weight: 2
                }}
              >
                <Popup>
                  <strong>{f.location}</strong>
                  <br />
                  <span style={{ fontSize: 11 }}>
                    {f.severity} · {f.road_status}
                  </span>
                </Popup>
              </CircleMarker>
            ))}

          {/* Start / destination markers */}
          {start && <Marker position={[start.lat, start.lng]} icon={startIcon} />}
          {end && <Marker position={[end.lat, end.lng]} icon={endIcon} />}

          {/* Route polyline */}
          {result && result.route && result.route.geometry && (
            <Polyline
              // OSRM sends [lng, lat], Leaflet needs [lat, lng]. We map it here:
              positions={result.route.geometry.coordinates.map(coord => [coord[1], coord[0]])}
              pathOptions={{
                color: routeColor,
                weight: 6,
                opacity: 0.85
              }}
            />
          )}
        </MapContainer>
      </div>

      {/* ---------- Action row ---------- */}
      <div className="route-actions">
        <div className="route-picks">
          <span>
            <strong>Start:</strong>{' '}
            {start
              ? `${start.lat.toFixed(4)}, ${start.lng.toFixed(4)}`
              : 'not set'}
          </span>
          <span>
            <strong>Destination:</strong>{' '}
            {end
              ? `${end.lat.toFixed(4)}, ${end.lng.toFixed(4)}`
              : 'not set'}
          </span>
        </div>

        <button
          className="primary-button"
          onClick={findRoute}
          disabled={loading || !start || !end}
        >
          {loading ? 'Finding route…' : 'Find Safe Route →'}
        </button>
      </div>

      <p className="route-disclaimer">
        Note: FloodPath is a prototype. Routes are based on reported flood data
        and may not reflect real-time conditions. Always use official emergency
        guidance during a flood event.
      </p>
    </section>
  )
}