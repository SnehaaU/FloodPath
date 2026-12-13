import { useState, useEffect } from 'react'

function AdminOverview({ onGoTo, userRole }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('http://localhost:5000/api/admin/stats', {
          headers: { 'x-user-role': userRole || 'admin' }
        })
        const data = await res.json()

        if (!res.ok) {
          setError(data.message || 'Could not load stats.')
          return
        }

        setStats(data)
      } catch (err) {
        console.error('Stats fetch failed:', err)
        setError('Could not connect to the server.')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [userRole])

  if (loading) {
    return <div className="admin-loading">Loading overview…</div>
  }

  if (error) {
    return (
      <div className="admin-card">
        <div className="admin-empty">
          <div className="admin-empty-icon">⚠</div>
          <h4>Could not load data</h4>
          <p>{error}</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <section className="admin-stats">
        <article className="admin-stat">
          <span className="admin-stat-icon blue">🌊</span>
          <p className="admin-stat-label">TOTAL FLOOD REPORTS</p>
          <h2 className="admin-stat-value">{stats.totalFloods}</h2>
          <p className="admin-stat-hint">Confirmed flood zones on the map</p>
        </article>

        <article className="admin-stat">
          <span className="admin-stat-icon red">⚠</span>
          <p className="admin-stat-label">ACTIVE HIGH-RISK AREAS</p>
          <h2 className="admin-stat-value">{stats.activeHighRisk}</h2>
          <p className="admin-stat-hint">Severity: high or critical</p>
        </article>

        <article className="admin-stat">
          <span className="admin-stat-icon green">🏠</span>
          <p className="admin-stat-label">AVAILABLE RELIEF CENTRES</p>
          <h2 className="admin-stat-value">{stats.availableRelief}</h2>
          <p className="admin-stat-hint">Currently open</p>
        </article>

        <article className="admin-stat">
          <span className="admin-stat-icon amber">📥</span>
          <p className="admin-stat-label">PENDING REPORTS</p>
          <h2 className="admin-stat-value">{stats.pendingReports}</h2>
          <p className="admin-stat-hint">Awaiting verification</p>
        </article>
      </section>

      <section className="admin-card">
        <div className="admin-card-heading">
          <div>
            <h3>Quick actions</h3>
            <p>Jump straight to the most common tasks.</p>
          </div>
        </div>

        <div className="admin-quick-grid">
          <button className="admin-quick-card" onClick={() => onGoTo('floods')}>
            <span className="admin-quick-icon">🌊</span>
            <h4>Add flood information</h4>
            <p>Record a new flooded or blocked location.</p>
            <span className="admin-quick-arrow">Open →</span>
          </button>

          <button className="admin-quick-card" onClick={() => onGoTo('verify')}>
            <span className="admin-quick-icon">📥</span>
            <h4>Verify pending reports</h4>
            <p>Approve or reject citizen submissions.</p>
            <span className="admin-quick-arrow">
              {stats.pendingReports > 0
                ? `Review ${stats.pendingReports} →`
                : 'Open →'}
            </span>
          </button>

          <button className="admin-quick-card" onClick={() => onGoTo('relief')}>
            <span className="admin-quick-icon">🏠</span>
            <h4>Manage relief centres</h4>
            <p>Update capacity and availability.</p>
            <span className="admin-quick-arrow">Open →</span>
          </button>

          <button className="admin-quick-card" onClick={() => onGoTo('alerts')}>
            <span className="admin-quick-icon">📢</span>
            <h4>Publish an alert</h4>
            <p>Send a warning to users in affected areas.</p>
            <span className="admin-quick-arrow">Open →</span>
          </button>
        </div>
      </section>
    </>
  )
}

export default AdminOverview