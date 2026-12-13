import FloodMap from '../FloodMap'

function FloodMapPage() {
  return (
    <section className="full-page-card">
      <div className="panel-heading">
        <div>
          <h3>Flood Zone Overview</h3>
          <p>Interactive flood monitoring map</p>
        </div>
        <span className="tag">DEMO</span>
      </div>

      <div className="interactive-map full">
        <FloodMap />
      </div>

      <div className="legend">
        <span><i className="dot red-dot"></i> High risk</span>
        <span><i className="dot orange-dot"></i> Medium risk</span>
        <span><i className="dot green-dot"></i> Safer area</span>
      </div>
    </section>
  )
}

export default FloodMapPage