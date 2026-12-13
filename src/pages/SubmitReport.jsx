import { useState } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

/* Fix default marker icons (Leaflet + Vite quirk) */
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
})

const DEFAULT_CENTER = [19.0760, 72.8777] // Mumbai
const API = 'http://localhost:5000/api/reports'

/* ---------- Helper: Fetch address from coordinates ---------- */
const getAddressFromCoords = async (lat, lng) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
    );
    const data = await response.json();
    
    if (data.address) {
      const { road, neighbourhood, suburb, city, town, village } = data.address;
      // Combine the most relevant parts of the address
      const parts = [road, neighbourhood || suburb, city || town || village].filter(Boolean);
      return parts.join(', ') || data.display_name.split(',')[0]; 
    }
    return '';
  } catch (error) {
    console.error("Error fetching address:", error);
    return '';
  }
};

function LocationPicker({ position, onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng)
    }
  })
  return position ? <Marker position={position} /> : null
}

const BLANK_FORM = {
  location: '',
  latitude: '',
  longitude: '',
  road_name: '',
  road_status: 'flooded',
  severity: 'medium',
  water_level: '',
  description: ''
}

export default function SubmitReport({ userEmail }) {
  const [form, setForm] = useState(BLANK_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  /* ---------- UPDATED: Map pick auto-fills location ---------- */
  async function handleMapPick(lat, lng) {
    const formattedLat = lat.toFixed(6);
    const formattedLng = lng.toFixed(6);

    // 1. Immediately update coordinates and drop the pin
    setForm((f) => ({
      ...f,
      latitude: formattedLat,
      longitude: formattedLng
    }));

    // 2. Fetch the address in the background
    const address = await getAddressFromCoords(formattedLat, formattedLng);
    
    // 3. Auto-fill the location field if an address was found
    if (address) {
      setForm((f) => ({
        ...f,
        location: address
      }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess(false)

    if (!form.location.trim()) {
      setError('Location is required.')
      return
    }

    setSubmitting(true)

    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': userEmail || ''
        },
        body: JSON.stringify(form)
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Could not submit report.')
        return
      }

      setForm(BLANK_FORM)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 6000)
    } catch (err) {
      console.error('Submit failed:', err)
      setError('Could not connect to the server.')
    } finally {
      setSubmitting(false)
    }
  }

  const markerPos =
    form.latitude && form.longitude
      ? [Number(form.latitude), Number(form.longitude)]
      : null

  return (
    <section className="full-page-card">
      <div className="panel-heading">
        <div>
          <h3>Report a flood</h3>
          <p>
            Help others by sharing what you see. Reports are reviewed by
            an admin before appearing on the map.
          </p>
        </div>
      </div>

      {error && (
        <div className="report-banner report-banner-error" role="alert">
          ⚠ {error}
        </div>
      )}

      {success && (
        <div className="report-banner report-banner-success" role="status">
          ✓ Thank you! Your report has been submitted and is awaiting
          admin review.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="fm-grid">
          {/* LEFT — form fields */}
          <div className="fm-fields">
            <label className="fm-label">Location / area name *</label>
            <input
              className="fm-input"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder="e.g. MG Road, Sector 4 (Auto-fills on map click)"
              required
            />

            <label className="fm-label">Road name</label>
            <input
              className="fm-input"
              value={form.road_name}
              onChange={(e) => updateField('road_name', e.target.value)}
              placeholder="e.g. NH-44 Northbound"
            />

            <div className="fm-row">
              <div>
                <label className="fm-label">Road status *</label>
                <select
                  className="fm-input"
                  value={form.road_status}
                  onChange={(e) => updateField('road_status', e.target.value)}
                >
                  <option value="open">Open</option>
                  <option value="flooded">Flooded</option>
                  <option value="blocked">Blocked</option>
                </select>
              </div>

              <div>
                <label className="fm-label">Severity *</label>
                <select
                  className="fm-input"
                  value={form.severity}
                  onChange={(e) => updateField('severity', e.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            <div className="fm-row">
              <div>
                <label className="fm-label">Latitude</label>
                <input
                  className="fm-input"
                  value={form.latitude}
                  onChange={(e) => updateField('latitude', e.target.value)}
                  placeholder="Click map or type"
                />
              </div>

              <div>
                <label className="fm-label">Longitude</label>
                <input
                  className="fm-input"
                  value={form.longitude}
                  onChange={(e) => updateField('longitude', e.target.value)}
                  placeholder="Click map or type"
                />
              </div>
            </div>

            <label className="fm-label">Water level (m) — optional</label>
            <input
              className="fm-input"
              value={form.water_level}
              onChange={(e) => updateField('water_level', e.target.value)}
              placeholder="e.g. 1.2"
            />

            <label className="fm-label">Description</label>
            <textarea
              className="fm-input fm-textarea"
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Describe what you see — depth, blocked traffic, etc."
              rows={3}
            />

            <button
              type="submit"
              className="primary-button fm-submit"
              disabled={submitting}
            >
              {submitting ? 'Submitting…' : 'Submit report for review'}
            </button>
          </div>

          {/* RIGHT — map picker */}
          <div className="fm-map-col">
            <label className="fm-label">Click the map to set location</label>
            <div className="fm-map">
              <MapContainer
                center={markerPos || DEFAULT_CENTER}
                zoom={11}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution="&copy; OpenStreetMap"
                />
                <LocationPicker
                  position={markerPos}
                  onPick={handleMapPick}
                />
              </MapContainer>
            </div>
            <p className="fm-hint">
              {markerPos
                ? `Selected: ${markerPos[0].toFixed(4)}, ${markerPos[1].toFixed(4)}`
                : 'No location selected yet'}
            </p>
          </div>
        </div>
      </form>
    </section>
  )
}