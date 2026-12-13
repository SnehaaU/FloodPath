import './Index.css'

function Index({
  userName,
  onShowLogin,
  onShowRegister,
  onEnterDashboard,
}) {
  return (
    <div className="landing">
      {/* ---------- NAVBAR ---------- */}
      <header className="landing-nav">
        <div className="landing-brand">
          <span>🌊</span> FloodPath
        </div>

        <nav className="landing-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#impact">Impact</a>
        </nav>

        <div className="landing-actions">
          {userName ? (
            <button className="lp-btn-primary" onClick={onEnterDashboard}>
              Open Dashboard →
            </button>
          ) : (
            <>
              <button className="lp-btn-ghost" onClick={onShowLogin}>
                Sign in
              </button>
              <button className="lp-btn-primary" onClick={onShowRegister}>
                Get started
              </button>
            </>
          )}
        </div>
      </header>

      {/* ---------- HERO ---------- */}
      <section className="landing-hero">
        <div className="landing-hero-bg" />

        <div className="landing-hero-content">
          <span className="lp-pill">● Live flood intelligence</span>

          <h1>
            Don't drive into the flood.
            <br />
            <span className="lp-grad">Find a safer way home.</span>
          </h1>

          <p className="lp-sub">
            FloodPath maps flooded roads, reroutes you around danger, and
            points you to the nearest relief centre — so every trip during
            monsoon season is a safe one.
          </p>

          <div className="lp-hero-actions">
            <button className="lp-btn-primary lp-lg" onClick={onShowLogin}>
              Launch the map →
            </button>
            <button className="lp-btn-outline lp-lg" onClick={onShowRegister}>
              Create free account
            </button>
          </div>

          <div className="lp-stats">
            <div><strong>12,480+</strong><span>Routes rerouted</span></div>
            <div><strong>340+</strong><span>Flood zones tracked</span></div>
            <div><strong>98</strong><span>Relief centres mapped</span></div>
          </div>
        </div>

        {/* Decorative route-safety card */}
        <div className="lp-hero-card">
          <div className="lp-card-head">
            <span>Route Safety Check</span>
            <span className="lp-live">LIVE</span>
          </div>

          <div className="lp-map">
            <div className="lp-road safe" style={{ top: '28%', left: '8%', width: '55%' }} />
            <div className="lp-road flooded" style={{ top: '55%', left: '18%', width: '72%' }} />
            <div className="lp-road safe" style={{ top: '76%', left: '5%', width: '45%' }} />
            <span className="lp-pin start" style={{ top: '24%', left: '6%' }}>A</span>
            <span className="lp-pin end" style={{ top: '73%', left: '82%' }}>B</span>
            <span className="lp-flood" style={{ top: '50%', left: '48%' }}>⚠</span>
          </div>

          <div className="lp-card-foot">
            <span className="lp-ok">✓ Safe route found</span>
            <span className="lp-time">ETA 14 min · +3 min detour</span>
          </div>
        </div>
      </section>

      {/* ---------- TICKER ---------- */}
      <div className="landing-ticker">
        <div className="landing-ticker-track">
          <span>⚠ Flooded: MG Road, Sector 4</span>
          <span>⚠ Blocked: Riverside Bridge</span>
          <span>✓ Clear: NH-44 Northbound</span>
          <span>🏠 Relief open: Central High School</span>
          <span>⚠ Flooded: Old Market Street</span>
          <span>✓ Clear: Ring Road East</span>
          {/* duplicated for seamless loop */}
          <span>⚠ Flooded: MG Road, Sector 4</span>
          <span>⚠ Blocked: Riverside Bridge</span>
          <span>✓ Clear: NH-44 Northbound</span>
          <span>🏠 Relief open: Central High School</span>
        </div>
      </div>

      {/* ---------- FEATURES ---------- */}
      <section id="features" className="landing-section">
        <span className="lp-eyebrow">WHY FLOODPATH</span>
        <h2>Everything you need when the water rises.</h2>

        <div className="lp-grid">
          <div className="lp-card">
            <div className="lp-card-icon">🗺️</div>
            <h3>Interactive flood map</h3>
            <p>
              See flooded, blocked and safe roads on a live overlay.
              Zoom, filter and inspect any area before you travel.
            </p>
          </div>

          <div className="lp-card">
            <div className="lp-card-icon">🧭</div>
            <h3>Safe route guidance</h3>
            <p>
              Enter start and destination — FloodPath warns you if your
              route crosses a hazard and suggests a safer alternative.
            </p>
          </div>

          <div className="lp-card">
            <div className="lp-card-icon">🏠</div>
            <h3>Relief centres</h3>
            <p>
              Find the nearest shelter, relief centre or medical point
              with distance and direction at a glance.
            </p>
          </div>

          <div className="lp-card">
            <div className="lp-card-icon">📢</div>
            <h3>Crowd reporting</h3>
            <p>
              Report a flooded street or blocked road in seconds. Every
              report makes the map safer for the next traveler.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- HOW IT WORKS ---------- */}
      <section id="how" className="landing-section alt">
        <span className="lp-eyebrow">HOW IT WORKS</span>
        <h2>Three steps to a safer route.</h2>

        <div className="lp-steps">
          <div className="lp-step">
            <span className="lp-step-num">01</span>
            <h4>Set your trip</h4>
            <p>Enter where you're starting and where you need to reach.</p>
          </div>
          <div className="lp-step">
            <span className="lp-step-num">02</span>
            <h4>Check the route</h4>
            <p>We compare your route against live flood &amp; road data.</p>
          </div>
          <div className="lp-step">
            <span className="lp-step-num">03</span>
            <h4>Travel safe</h4>
            <p>Follow the safest path and locate nearby relief centres.</p>
          </div>
        </div>
      </section>

      {/* ---------- IMPACT ---------- */}
      <section id="impact" className="landing-impact">
        <h2>Built for the communities that face the water first.</h2>
        <p>
          FloodPath is a prototype flood-management system designed for
          citizens, responders and local authorities. It combines
          crowdsourced reports with route analysis so no one has to guess
          whether the road ahead is safe.
        </p>

        <button className="lp-btn-primary lp-lg" onClick={onShowLogin}>
          Try the prototype →
        </button>
      </section>

      {/* ---------- FOOTER ---------- */}
      <footer className="landing-footer">
        <div>🌊 <strong>FloodPath</strong> — Navigate safely. Stay prepared.</div>
        <div className="landing-footer-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
        </div>
        <div className="landing-footer-copy">
          © {new Date().getFullYear()} FloodPath. Prototype for demonstration.
        </div>
      </footer>
    </div>
  )
}

export default Index