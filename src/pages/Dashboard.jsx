import { useState, useEffect } from 'react'

const API = 'http://localhost:5000/api/floods'

export default function Dashboard({ userName, onGoTo }) {
  const [floods, setFloods] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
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
    load()
  }, [])

  /* ---------- Compute stats from the floods list ---------- */
  const totalFloods = floods.length

  const highRiskCount = floods.filter(
    (f) => f.severity === 'high' || f.severity === 'critical'
  ).length

  const affectedRoads = floods.filter(
    (f) => f.road_status === 'flooded' || f.road_status === 'blocked'
  ).length

  /* Route status: safe if there are no blocked roads, otherwise "Caution" */
  const blockedCount = floods.filter((f) => f.road_status === 'blocked').length
  const routeStatus =
    blockedCount === 0 ? 'Available' : `${blockedCount} blocked`

  /* ---------- Recent 3 reports for the activity list ---------- */
  const recent = floods.slice(0, 3)

  return (
    <>
      <section className="welcome">
        <div>
          <p className="eyebrow">FLOOD MANAGEMENT &amp; RESPONSE</p>
          <h2>
            Welcome back{userName ? `, ${userName.split(' ')[0]}` : ''}.
          </h2>
          <p>
            Here's a snapshot of current conditions. Open any section from
            the sidebar.
          </p>
        </div>
        <span className="wave">🌊</span>
      </section>

      <section className="stats">
        <article className="stat-card">
          <span className="stat-icon red">⚠</span>
          <p>Active Flood Reports</p>
          <h2>{loading ? '—' : totalFloods}</h2>
          <small>Currently recorded on the map</small>
        </article>

        <article className="stat-card">
          <span className="stat-icon orange">⌁</span>
          <p>High-Risk Areas</p>
          <h2>{loading ? '—' : highRiskCount}</h2>
          <small>Severity: high or critical</small>
        </article>

        <article className="stat-card">
          <span className="stat-icon green">🛣️</span>
          <p>Affected Roads</p>
          <h2>{loading ? '—' : affectedRoads}</h2>
          <small>Flooded or blocked</small>
        </article>

        <article className="stat-card">
          <span className="stat-icon blue">➜</span>
          <p>Route Status</p>
          <h2 className="safe-text">{loading ? '—' : routeStatus}</h2>
          <small>
            {blockedCount === 0
              ? 'No roads fully blocked'
              : 'Some roads blocked'}
          </small>
        </article>
      </section>

      {/* Quick access grid */}
      <section className="quick-grid">
        <button className="quick-card" onClick={() => onGoTo('map')}>
          <span className="quick-icon">📍</span>
          <h3>Flood Map</h3>
          <p>See flooded, blocked and safe roads on the live map.</p>
          <span className="quick-arrow">Open →</span>
        </button>

        <button className="quick-card" onClick={() => onGoTo('submit')}>
          <span className="quick-icon">📢</span>
          <h3>Report a Flood</h3>
          <p>Help others by sharing what you see in your area.</p>
          <span className="quick-arrow">Open →</span>
        </button>

        <button className="quick-card" onClick={() => onGoTo('routes')}>
          <span className="quick-icon">➜</span>
          <h3>Safe Routes</h3>
          <p>Plan a route that avoids flooded roads.</p>
          <span className="quick-arrow">Open →</span>
        </button>

        <button className="quick-card" onClick={() => onGoTo('shelters')}>
          <span className="quick-icon">🏠</span>
          <h3>Relief Centres</h3>
          <p>Find the nearest shelter or help point.</p>
          <span className="quick-arrow">Open →</span>
        </button>
      </section>

      {/* Recent activity */}
      <section className="panel" style={{ padding: 22 }}>
        <div
          className="panel-heading"
          style={{ display: 'flex', justifyContent: 'space-between' }}
        >
          <div>
            <h3>Recent flood reports</h3>
            <p>The latest confirmed entries on the map.</p>
          </div>
          <button
            className="primary-button"
            onClick={() => onGoTo('map')}
          >
            View on map →
          </button>
        </div>

        {loading ? (
          <p style={{ fontSize: 12, color: '#7b8c9c' }}>Loading…</p>
        ) : recent.length === 0 ? (
          <p style={{ fontSize: 12, color: '#7b8c9c' }}>
            No flood reports yet. When an admin adds one, it appears here.
          </p>
        ) : (
          recent.map((f) => (
            <div className="report" key={f.id}>
              <span className="report-icon">
                {f.severity === 'critical' || f.severity === 'high'
                  ? '⚠'
                  : '✓'}
              </span>
              <div className="report-info">
                <strong>{f.location}</strong>
                <p>
                  {f.road_name || '—'} ·{' '}
                  {new Date(f.created_at).toLocaleDateString()}
                </p>
              </div>
              <span
                className={`risk ${
                  f.severity === 'critical' || f.severity === 'high'
                    ? 'high'
                    : f.severity === 'medium'
                      ? 'medium'
                      : 'low'
                }`}
              >
                {f.severity.charAt(0).toUpperCase() + f.severity.slice(1)}
              </span>
            </div>
          ))
        )}
      </section>
    </>
  )
}