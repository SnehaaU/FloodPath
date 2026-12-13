function Reports({ onGoTo }) {
  const reports = [
    { icon: '⚠', title: 'Waterlogging detected',     loc: 'Main Road · Sample location',    risk: 'high',   label: 'High' },
    { icon: '⚠', title: 'Road partially flooded',    loc: 'Market Area · Sample location',  risk: 'medium', label: 'Medium' },
    { icon: '✓', title: 'Area under observation',    loc: 'Central Area · Sample location', risk: 'low',    label: 'Low' },
    { icon: '⚠', title: 'Bridge under water',        loc: 'Riverside · Sample location',    risk: 'high',   label: 'High' },
    { icon: '✓', title: 'Road cleared',              loc: 'Ring Road · Sample location',    risk: 'low',    label: 'Low' }
  ]

  return (
    <section className="full-page-card">
      <div className="panel-heading">
        <div>
          <h3>Recent Flood Reports</h3>
          <p>Illustrative reports for the prototype</p>
        </div>
        <button className="primary-button" onClick={() => onGoTo('routes')}>
          Plan a safe route →
        </button>
      </div>

      <div className="reports-list">
        {reports.map((r, i) => (
          <div className="report" key={i}>
            <span className="report-icon">{r.icon}</span>
            <div className="report-info">
              <strong>{r.title}</strong>
              <p>{r.loc}</p>
            </div>
            <span className={`risk ${r.risk}`}>{r.label}</span>
          </div>
        ))}
      </div>

      <p className="demo-note">
        Note: Flood reports shown here are sample data, not live conditions.
      </p>
    </section>
  )
}

export default Reports