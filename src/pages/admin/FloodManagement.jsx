import { useState, useEffect } from 'react'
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
const API = 'http://localhost:5000/api/floods'
const ADMIN_HEADERS = {
  'Content-Type': 'application/json',
  'x-user-role': 'admin'
}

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
      // Fallback to just the display_name first part if specific parts are missing
      return parts.join(', ') || data.display_name.split(',')[0]; 
    }
    return '';
  } catch (error) {
    console.error("Error fetching address:", error);
    return '';
  }
};

/* ---------- Click handler for the mini map ---------- */
function LocationPicker({ position, onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng)
    }
  })

  return position ? <Marker position={position} /> : null
}

/* ---------- Blank form state ---------- */
const BLANK_FORM = {
  location: '',
  latitude: '',
  longitude: '',
  road_name: '',
  road_status: 'flooded',
  severity: 'medium',
  water_level: '',
  description: '',
  source: ''
}

export default function FloodManagement() {
  const [floods, setFloods] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(BLANK_FORM)
  const [editingId, setEditingId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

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
  }, [])

  /* ---------- Form helpers ---------- */
  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  /* ---------- UPDATED: Map pick auto-fills location ---------- */
  async function handleMapPick(lat, lng) {
    const formattedLat = lat.toFixed(6);
    const formattedLng = lng.toFixed(6);

    // 1. Immediately update coordinates so the pin drops instantly
    setForm((f) => ({
      ...f,
      latitude: formattedLat,
      longitude: formattedLng
    }));

    // 2. Fetch the address in the background
    const address = await getAddressFromCoords(formattedLat, formattedLng);
    
    // 3. Update the location field if an address was found
    if (address) {
      setForm((f) => ({
        ...f,
        location: address
      }));
    }
  }

  function resetForm() {
    setForm(BLANK_FORM)
    setEditingId(null)
    setError('')
  }

  /* ---------- Submit (create or update) ---------- */
  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccessMsg('')

    if (!form.location.trim()) {
      setError('Location is required.')
      return
    }

    setSubmitting(true)

    try {
      const url = editingId ? `${API}/${editingId}` : API
      const method = editingId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: ADMIN_HEADERS,
        body: JSON.stringify(form)
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Save failed.')
        return
      }

      setSuccessMsg(
        editingId ? 'Flood report updated.' : 'Flood report added.'
      )
      resetForm()
      await loadFloods()

      // Auto-dismiss success after 3s
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err) {
      console.error('Save failed:', err)
      setError('Could not connect to the server.')
    } finally {
      setSubmitting(false)
    }
  }

  /* ---------- Edit existing ---------- */
  function handleEdit(flood) {
    setEditingId(flood.id)
    setForm({
      location:     flood.location || '',
      latitude:     flood.latitude ?? '',
      longitude:    flood.longitude ?? '',
      road_name:    flood.road_name || '',
      road_status:  flood.road_status || 'flooded',
      severity:     flood.severity || 'medium',
      water_level:  flood.water_level ?? '',
      description:  flood.description || '',
      source:       flood.source || ''
    })
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  /* ---------- Delete ---------- */
  async function handleDelete(id) {
    if (!window.confirm('Delete this flood report?')) return

    try {
      const res = await fetch(`${API}/${id}`, {
        method: 'DELETE',
        headers: ADMIN_HEADERS
      })
      const data = await res.json()

      if (!res.ok) {
        alert(data.message || 'Delete failed.')
        return
      }

      await loadFloods()
    } catch (err) {
      console.error('Delete failed:', err)
      alert('Could not connect to the server.')
    }
  }

  /* ---------- Map preview marker position ---------- */
  const markerPos =
    form.latitude && form.longitude
      ? [Number(form.latitude), Number(form.longitude)]
      : null

  return (
    <>
      {/* ---------- FORM ---------- */}
      <section className="admin-card">
        <div className="admin-card-heading">
          <div>
            <h3>
              {editingId
                ? `Edit flood report #${editingId}`
                : 'Add flood information'}
            </h3>
            <p>
              Fill in the details or click on the map to set the location.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              className="admin-btn admin-btn-ghost"
              onClick={resetForm}
            >
              Cancel edit
            </button>
          )}
        </div>

        {error && (
          <div className="admin-error" role="alert">⚠ {error}</div>
        )}

        {successMsg && (
          <div className="admin-success" role="status">✓ {successMsg}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="fm-grid">
            {/* LEFT COLUMN — form fields */}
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

              <div className="fm-row">
                <div>
                  <label className="fm-label">Water level (m)</label>
                  <input
                    className="fm-input"
                    value={form.water_level}
                    onChange={(e) => updateField('water_level', e.target.value)}
                    placeholder="e.g. 1.2"
                  />
                </div>

                <div>
                  <label className="fm-label">Source</label>
                  <input
                    className="fm-input"
                    value={form.source}
                    onChange={(e) => updateField('source', e.target.value)}
                    placeholder="e.g. Field team, News"
                  />
                </div>
              </div>

              <label className="fm-label">Description</label>
              <textarea
                className="fm-input fm-textarea"
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Optional notes, accessibility, etc."
                rows={3}
              />

              <button
                type="submit"
                className="admin-btn admin-btn-primary fm-submit"
                disabled={submitting}
              >
                {submitting
                  ? 'Saving…'
                  : editingId
                    ? 'Update flood report'
                    : 'Add flood report'}
              </button>
            </div>

            {/* RIGHT COLUMN — map picker */}
            <div className="fm-map-col">
              <label className="fm-label">
                Click the map to set location
              </label>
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

      {/* ---------- LIST ---------- */}
      <section className="admin-card">
        <div className="admin-card-heading">
          <div>
            <h3>Confirmed flood reports ({floods.length})</h3>
            <p>These appear on the user-facing flood map.</p>
          </div>
        </div>

        {loading ? (
          <div className="admin-loading">Loading flood reports…</div>
        ) : floods.length === 0 ? (
          <div className="admin-empty">
            <div className="admin-empty-icon">🌊</div>
            <h4>No flood reports yet</h4>
            <p>Use the form above to add the first one.</p>
          </div>
        ) : (
          <div className="fm-table-wrap">
            <table className="fm-table">
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Road</th>
                  <th>Status</th>
                  <th>Severity</th>
                  <th>Water</th>
                  <th>Reported</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {floods.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <strong>{f.location}</strong>
                      {f.latitude && f.longitude && (
                        <div className="fm-coords">
                          {Number(f.latitude).toFixed(4)},{' '}
                          {Number(f.longitude).toFixed(4)}
                        </div>
                      )}
                    </td>
                    <td>{f.road_name || '—'}</td>
                    <td>
                      <span className={`fm-badge fm-status-${f.road_status}`}>
                        {f.road_status}
                      </span>
                    </td>
                    <td>
                      <span className={`fm-badge fm-sev-${f.severity}`}>
                        {f.severity}
                      </span>
                    </td>
                    <td>{f.water_level ? `${f.water_level} m` : '—'}</td>
                    <td className="fm-date">
                      {new Date(f.created_at).toLocaleDateString()}
                    </td>
                    <td className="fm-actions">
                      <button
                        type="button"
                        className="admin-btn admin-btn-ghost"
                        onClick={() => handleEdit(f)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger"
                        onClick={() => handleDelete(f.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}