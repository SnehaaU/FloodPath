import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

const DEFAULT_CENTER = [19.0760, 72.8777] // Mumbai
const API = 'http://localhost:5000/api/floods'

/* Color by severity */
function severityColor(severity) {
  switch (severity) {
    case 'critical': return '#b02a2a'
    case 'high':     return '#e05151'
    case 'medium':   return '#e3a13a'
    case 'low':      return '#4aa8d8'
    default:         return '#8a98a6'
  }
}

function FloodMap() {
  const [floods, setFloods] = useState([])
  const [loading, setLoading] = useState(true)

  /* ---------- Load floods ---------- */
  async function loadFloods() {
    try {
      const res = await fetch(API)
      const data = await res.json()
      if (res.ok) setFloods(data.floods || [])
    } catch (err) {
      console.error('Load floods failed:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFloods()
    // Refresh every 60 seconds
    const interval = setInterval(loadFloods, 60000)
    return () => clearInterval(interval)
  }, [])

  /* Only show markers that have coordinates */
  const mapped = floods.filter(
    (f) => f.latitude != null && f.longitude != null
  )

  return (
    <>
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={11}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap"
        />

        {mapped.map((f) => (
          <CircleMarker
            key={f.id}
            center={[Number(f.latitude), Number(f.longitude)]}
            radius={12}
            pathOptions={{
              color: severityColor(f.severity),
              fillColor: severityColor(f.severity),
              fillOpacity: 0.55,
              weight: 2
            }}
          >
            <Popup>
              <div style={{ minWidth: 180 }}>
                <strong style={{ fontSize: 13 }}>{f.location}</strong>
                {f.road_name && (
                  <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>
                    🛣️ {f.road_name}
                  </div>
                )}
                <div style={{ marginTop: 8, fontSize: 11 }}>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '2px 7px',
                      borderRadius: 4,
                      background: severityColor(f.severity) + '22',
                      color: severityColor(f.severity),
                      fontWeight: 700,
                      marginRight: 6
                    }}
                  >
                    {f.severity.toUpperCase()}
                  </span>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '2px 7px',
                      borderRadius: 4,
                      background: '#eef2f6',
                      color: '#4c5f70',
                      fontWeight: 700
                    }}
                  >
                    {f.road_status}
                  </span>
                </div>
                {f.water_level != null && (
                  <div style={{ fontSize: 11, marginTop: 6, color: '#555' }}>
                    💧 Water level: {f.water_level} m
                  </div>
                )}
                {f.description && (
                  <div
                    style={{
                      fontSize: 11,
                      marginTop: 6,
                      color: '#555',
                      lineHeight: 1.5
                    }}
                  >
                    {f.description}
                  </div>
                )}
                <div
                  style={{
                    fontSize: 10,
                    color: '#8a98a6',
                    marginTop: 8
                  }}
                >
                  {new Date(f.created_at).toLocaleString()}
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      {/* Loading state overlay */}
      {loading && (
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            background: 'rgba(255,255,255,0.95)',
            padding: '8px 14px',
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 700,
            color: '#4c5f70',
            boxShadow: '0 3px 10px rgba(0,0,0,0.1)',
            zIndex: 500
          }}
        >
          Loading flood data…
        </div>
      )}

      {/* "No data" overlay if nothing to show */}
      {!loading && mapped.length === 0 && (
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            background: 'rgba(255,255,255,0.95)',
            padding: '8px 14px',
            borderRadius: 8,
            fontSize: 12,
            color: '#7b8c9c',
            boxShadow: '0 3px 10px rgba(0,0,0,0.1)',
            zIndex: 500
          }}
        >
          No flood zones reported yet.
        </div>
      )}
    </>
  )
}

export default FloodMap