import { useState, useEffect } from 'react'
import '../admin.css'

function AdminLayout({
  page,
  onNavigate,
  userName,
  userEmail,
  onSignOut,
  children
}) {
  const [pendingCount, setPendingCount] = useState(0)

  // Fetch pending report count whenever the layout mounts
  useEffect(() => {
    async function loadPending() {
      try {
        const res = await fetch('http://localhost:5000/api/admin/stats', {
          headers: { 'x-user-role': 'admin' }
        })
        const data = await res.json()
        if (res.ok && typeof data.pendingReports === 'number') {
          setPendingCount(data.pendingReports)
        }
      } catch {
        // silent — no badge is fine if stats fail
      }
    }

    loadPending()
  }, [])

  const NAV = [
    { id: 'overview', icon: '▦',  label: 'Overview' },
    { id: 'floods',   icon: '🌊', label: 'Flood Management' },
    { id: 'verify',   icon: '📥', label: 'Verify Reports', badge: pendingCount },
    { id: 'relief',   icon: '🏠', label: 'Relief Centres' },
    { id: 'users',    icon: '👥', label: 'Users' },
    { id: 'alerts',   icon: '📢', label: 'Alerts' }
  ]

  const TITLES = {
    overview: ['Admin Overview', 'System status at a glance.'],
    floods:   ['Flood Management', 'Add and update confirmed flood information.'],
    verify:   ['Verify Reports', 'Review citizen-submitted flood reports.'],
    relief:   ['Relief Centres', 'Manage shelters and their availability.'],
    users:    ['User Management', 'Registered accounts and admin roles.'],
    alerts:   ['Alerts & Announcements', 'Publish verified warnings.']
  }

  const [title, subtitle] = TITLES[page] || TITLES.overview

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <div className="admin-brand-row">
          <h2>🌊 FloodPath</h2>
          <span className="admin-badge">ADMIN</span>
        </div>
        <p className="admin-subtitle">Administrator Console</p>

        <nav>
          {NAV.map((item) => (
            <button
              key={item.id}
              className={
                page === item.id
                  ? 'admin-nav-item active'
                  : 'admin-nav-item'
              }
              onClick={() => onNavigate(item.id)}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              {item.label}
              {item.badge > 0 && (
                <span className="admin-nav-count">{item.badge}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <span>FloodPath · Admin Console</span>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>

          <div className="admin-topbar-right">
            <div className="admin-status">● Admin Session</div>

            <div className="admin-account">
              <div className="admin-account-info">
                <strong>{userName || 'Administrator'}</strong>
                <span>{userEmail}</span>
              </div>

              <button className="admin-logout" onClick={onSignOut}>
                Sign Out
              </button>
            </div>
          </div>
        </header>

        <div className="admin-page-body">{children}</div>
      </main>
    </div>
  )
}

export default AdminLayout