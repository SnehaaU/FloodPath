function DashboardLayout({
  page,
  onNavigate,
  userName,
  userEmail,
  onSignOut,
  children
}) {
 const NAV = [
  { id: 'dashboard', icon: '▦', label: 'Dashboard' },
  { id: 'map',       icon: '📍', label: 'Flood Map' },
  { id: 'submit',    icon: '📢', label: 'Report a Flood' },
  { id: 'routes',    icon: '➜', label: 'Safe Routes' },
  { id: 'shelters',  icon: '🏠', label: 'Relief Centres' }
]

  const TITLES = {
  dashboard: ['Dashboard', 'Overview of current flood conditions.'],
  map:       ['Flood Map', 'Interactive map of affected zones.'],
  submit:    ['Report a Flood', 'Submit a flood report for admin review.'],
  routes:    ['Safe Routes', 'Plan a route that avoids flooded roads.'],
  shelters:  ['Relief Centres', 'Nearby shelters and help points.']
}

  const [title, subtitle] = TITLES[page] || TITLES.dashboard

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>🌊 FloodPath</h2>
        <p className="subtitle">Flood Management System</p>

        <nav>
          {NAV.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? 'nav-item active' : 'nav-item'}
              onClick={() => onNavigate(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span>FloodPath</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>

          <div className="topbar-right">
            <div className="status">● System Online</div>

            <div className="account-actions">
              <div className="account-info">
                <strong>{userName || 'FloodPath User'}</strong>
                <span>{userEmail}</span>
              </div>

              <button className="logout-button" onClick={onSignOut}>
                Sign Out
              </button>
            </div>
          </div>
        </header>

        <div className="page-body">{children}</div>
      </main>
    </div>
  )
}

export default DashboardLayout