import { useState, useEffect } from 'react'

const API = 'http://localhost:5000/api/reports'
const ADMIN_HEADERS = { 'x-user-role': 'admin' }

export default function VerifyReports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [workingId, setWorkingId] = useState(null)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  async function loadReports() {
    try {
      const res = await fetch(`${API}/pending`, { headers: ADMIN_HEADERS })
      const data = await res.json()
      if (!res.ok) {
        setError(data.message || 'Could not load pending reports.')
        return
      }
      setReports(data.reports || [])
      setError('')
    } catch (err) {
      console.error('Load pending failed:', err)
      setError('Could not connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports()
  }, [])

  async function handleAction(id, action) {
    if (action === 'reject' &&
        !window.confirm('Reject this report? It will not appear on the map.')) {
      return
    }

    setWorkingId(id)
    setError('')

    try {
      const res = await fetch(`${API}/${id}/${action}`, {
        method: 'POST',
        headers: ADMIN_HEADERS
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || `${action} failed.`)
        return
      }

      // Remove from the list immediately
      setReports((list) => list.filter((r) => r.id !== id))

      // Show success toast
      setToast(
        action === 'approve'
          ? 'Report approved and added to the map.'
          : 'Report rejected.'
      )
      setTimeout(() => setToast(''), 3000)
    } catch (err) {
      console.error(`${action} failed:`, err)
      setError('Could not connect to the server.')
    } finally {
      setWorkingId(null)
    }
  }

  function severityClass(sev) {
    return `fm-badge fm-sev-${sev}`
  }

  function statusClass(status) {
    return `fm-badge fm-status-${status}`
  }

  return (
    <>
      {error && (
        <div className="admin-error" role="alert">⚠ {error}</div>
      )}

      {toast && (
        <div className="admin-success" role="status">✓ {toast}</div>
      )}

      <section className="admin-card">
        <div className="admin-card-heading">
          <div>
            <h3>Pending reports ({reports.length})</h3>
            <p>
              User submissions awaiting your review. Approve to add them to
              the flood map, or reject to dismiss.
            </p>
          </div>
          <button
            type="button"
            className="admin-btn admin-btn-ghost"
            onClick={loadReports}
          >
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div className="admin-loading">Loading pending reports…</div>
        ) : reports.length === 0 ? (
          <div className="admin-empty">
            <div className="admin-empty-icon">✓</div>
            <h4>All caught up</h4>
            <p>No reports are awaiting review right now.</p>
          </div>
        ) : (
          <div className="vr-list">
            {reports.map((r) => (
              <article key={r.id} className="vr-card">
                <div className="vr-head">
                  <div>
                    <h4>{r.location}</h4>
                    {r.road_name && (
                      <p className="vr-road">🛣️ {r.road_name}</p>
                    )}
                  </div>
                  <div className="vr-badges">
                    <span className={statusClass(r.road_status)}>
                      {r.road_status}
                    </span>
                    <span className={severityClass(r.severity)}>
                      {r.severity}
                    </span>
                  </div>
                </div>

                <div className="vr-meta">
                  <span>
                    👤 {r.submitter_name || 'Anonymous'}
                    {r.submitter_email ? ` · ${r.submitter_email}` : ''}
                  </span>
                  {r.latitude && r.longitude && (
                    <span>
                      📍 {Number(r.latitude).toFixed(4)},{' '}
                      {Number(r.longitude).toFixed(4)}
                    </span>
                  )}
                  {r.water_level != null && (
                    <span>💧 {r.water_level} m</span>
                  )}
                  <span>
                    🕒 {new Date(r.created_at).toLocaleString()}
                  </span>
                </div>

                {r.description && (
                  <p className="vr-desc">{r.description}</p>
                )}

                <div className="vr-actions">
                  <button
                    type="button"
                    className="admin-btn admin-btn-approve"
                    onClick={() => handleAction(r.id, 'approve')}
                    disabled={workingId === r.id}
                  >
                    {workingId === r.id ? 'Working…' : '✓ Approve'}
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-danger"
                    onClick={() => handleAction(r.id, 'reject')}
                    disabled={workingId === r.id}
                  >
                    ✕ Reject
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  )
}