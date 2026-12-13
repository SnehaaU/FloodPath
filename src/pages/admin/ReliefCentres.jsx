import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

/* Fix default marker icons */
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
})

const DEFAULT_CENTER = [19.0760, 72.8777] // Mumbai
// ⚠️ Make sure this matches your backend route!
const API = 'http://localhost:5000/api/relief-centres' 
const ADMIN_HEADERS = {
  'Content-Type': 'application/json',
  'x-user-role': 'admin'
}

/* Helper: Fetch address from coordinates */
const getAddressFromCoords = async (lat, lng) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
    );
    const data = await response.json();
    if (data.address) {
      const { road, neighbourhood, suburb, city, town, village } = data.address;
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
  name: '',
  address: '',
  latitude: '',
  longitude: '',
  capacity: '',
  occupancy: '0',
  status: 'open', // open, full, closed
  contact: ''
}

export default function ReliefCentres() {
  const [centres, setCentres] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(BLANK_FORM)
  const [editingId, setEditingId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  async function loadCentres() {
    try {
      const res = await fetch(API)
      const data = await res.json()
      if (res.ok) setCentres(data.centres || data.reliefCentres || [])
    } catch (err) {
      console.error('Load centres failed:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCentres()
  }, [])

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleMapPick(lat, lng) {
    const formattedLat = lat.toFixed(6);
    const formattedLng = lng.toFixed(6);

    setForm((f) => ({ ...f, latitude: formattedLat, longitude: formattedLng }));

    const address = await getAddressFromCoords(formattedLat, formattedLng);
    if (address) {
      setForm((f) => ({ ...f, address: address }));
    }
  }

  function resetForm() {
    setForm(BLANK_FORM)
    setEditingId(null)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccessMsg('')

    if (!form.name.trim() || !form.address.trim()) {
      setError('Name and Address are required.')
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

      setSuccessMsg(editingId ? 'Relief centre updated.' : 'Relief centre added.')
      resetForm()
      await loadCentres()
      setTimeout(() => setSuccessMsg(''), 3000)
    } catch (err) {
      console.error('Save failed:', err)
      setError('Could not connect to the server.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleEdit(centre) {
    setEditingId(centre.id)
    setForm({
      name: centre.name || '',
      address: centre.address || '',
      latitude: centre.latitude ?? '',
      longitude: centre.longitude ?? '',
      capacity: centre.capacity ?? '',
      occupancy: centre.occupancy ?? '0',
      status: centre.status || 'open',
      contact: centre.contact || ''
    })
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this relief centre?')) return
    try {
      const res = await fetch(`${API}/${id}`, {
        method: 'DELETE',
        headers: ADMIN_HEADERS
      })
      if (res.ok) await loadCentres()
      else alert('Delete failed.')
    } catch (err) {
      console.error('Delete failed:', err)
    }
  }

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
            <h3>{editingId ? `Edit Relief Centre #${editingId}` : 'Add Relief Centre'}</h3>
            <p>Manage shelters and their availability. Click the map to set the exact location.</p>
          </div>
          {editingId && (
            <button type="button" className="admin-btn admin-btn-ghost" onClick={resetForm}>
              Cancel edit
            </button>
          )}
        </div>

        {error && <div className="admin-error" role="alert">⚠ {error}</div>}
        {successMsg && <div className="admin-success" role="status">✓ {successMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="fm-grid">
            {/* LEFT COLUMN — form fields */}
            <div className="fm-fields">
              <label className="fm-label">Centre Name *</label>
              <input
                className="fm-input"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. St. Xavier's High School"
                required
              />

              <label className="fm-label">Address / Area *</label>
              <input
                className="fm-input"
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="Auto-fills on map click"
                required
              />

              <div className="fm-row">
                <div>
                  <label className="fm-label">Capacity</label>
                  <input
                    type="number"
                    className="fm-input"
                    value={form.capacity}
                    onChange={(e) => updateField('capacity', e.target.value)}
                    placeholder="e.g. 500"
                  />
                </div>
                <div>
                  <label className="fm-label">Current Occupancy</label>
                  <input
                    type="number"
                    className="fm-input"
                    value={form.occupancy}
                    onChange={(e) => updateField('occupancy', e.target.value)}
                    placeholder="e.g. 120"
                  />
                </div>
              </div>

              <div className="fm-row">
                <div>
                  <label className="fm-label">Status *</label>
                  <select
                    className="fm-input"
                    value={form.status}
                    onChange={(e) => updateField('status', e.target.value)}
                  >
                    <option value="open">Open (Accepting people)</option>
                    <option value="full">Full (At capacity)</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="fm-label">Contact Number</label>
                  <input
                    className="fm-input"
                    value={form.contact}
                    onChange={(e) => updateField('contact', e.target.value)}
                    placeholder="e.g. +91 9876543210"
                  />
                </div>
              </div>

              <div className="fm-row">
                <div>
                  <label className="fm-label">Latitude</label>
                  <input
                    className="fm-input"
                    value={form.latitude}
                    onChange={(e) => updateField('latitude', e.target.value)}
                    placeholder="Click map"
                  />
                </div>
                <div>
                  <label className="fm-label">Longitude</label>
                  <input
                    className="fm-input"
                    value={form.longitude}
                    onChange={(e) => updateField('longitude', e.target.value)}
                    placeholder="Click map"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="admin-btn admin-btn-primary fm-submit"
                disabled={submitting}
              >
                {submitting ? 'Saving…' : editingId ? 'Update Centre' : 'Add Centre'}
              </button>
            </div>

            {/* RIGHT COLUMN — map picker */}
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
                  <LocationPicker position={markerPos} onPick={handleMapPick} />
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
            <h3>Registered Relief Centres ({centres.length})</h3>
            <p>These appear on the user-facing map during emergencies.</p>
          </div>
        </div>

        {loading ? (
          <div className="admin-loading">Loading relief centres…</div>
        ) : centres.length === 0 ? (
          <div className="admin-empty">
            <div className="admin-empty-icon">🏠</div>
            <h4>No relief centres yet</h4>
            <p>Use the form above to add the first one.</p>
          </div>
        ) : (
          <div className="fm-table-wrap">
            <table className="fm-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Address</th>
                  <th>Status</th>
                  <th>Occupancy</th>
                  <th>Contact</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {centres.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.address}</td>
                    <td>
                      <span className={`fm-badge fm-status-${c.status}`}>
                        {c.status?.toUpperCase()}
                      </span>
                    </td>
                    <td>{c.occupancy} / {c.capacity || '∞'}</td>
                    <td>{c.contact || '—'}</td>
                    <td className="fm-actions">
                      <button
                        type="button"
                        className="admin-btn admin-btn-ghost"
                        onClick={() => handleEdit(c)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger"
                        onClick={() => handleDelete(c.id)}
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