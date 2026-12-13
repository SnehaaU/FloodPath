import { useState, useEffect } from 'react'

const API = 'http://localhost:5000/api/relief-centres'

/* Helper: Calculate distance between two coordinates in kilometers */
function calculateDistance(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
  return R * c;
}

export default function Shelters() {
  const [centres, setCentres] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Search states
  const [searchQuery, setSearchQuery] = useState('')
  const [searchCoords, setSearchCoords] = useState(null) // { lat, lon }
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    async function loadCentres() {
      try {
        const res = await fetch(API)
        const data = await res.json()
        if (res.ok) {
          setCentres(data.centres || data.reliefCentres || data || [])
        } else {
          setError('Could not load relief centres.')
        }
      } catch (err) {
        console.error('Failed to fetch centres:', err)
        setError('Could not connect to the server.')
      } finally {
        setLoading(false)
      }
    }
    loadCentres()
  }, [])

  /* Handle Search Submit */
  async function handleSearch(e) {
    e.preventDefault()
    if (!searchQuery.trim()) {
      setSearchCoords(null)
      return
    }

    setSearching(true)
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`
      )
      const data = await res.json()
      
      if (data && data.length > 0) {
        setSearchCoords({
          lat: parseFloat(data[0].lat),
          lon: parseFloat(data[0].lon)
        })
      } else {
        alert('Location not found. Please try a different city or area name.')
      }
    } catch (err) {
      console.error('Search failed:', err)
      alert('Could not search for this location right now.')
    } finally {
      setSearching(false)
    }
  }

  /* Clear Search */
  function clearSearch() {
    setSearchQuery('')
    setSearchCoords(null)
  }

  /* Sort and calculate distances */
  const centresWithDistance = centres.map(centre => {
    let distance = null
    if (searchCoords && centre.latitude && centre.longitude) {
      distance = calculateDistance(
        searchCoords.lat, searchCoords.lon, 
        Number(centre.latitude), Number(centre.longitude)
      )
    }
    return { ...centre, distance }
  }).sort((a, b) => {
    if (a.distance !== null && b.distance !== null) return a.distance - b.distance
    return 0
  })

  /* SMART FILTER LOGIC */
  let displayedCentres = centresWithDistance
  let isFallback = false

  if (searchCoords) {
    // 1. Try to find centres within 2km
    const within2km = centresWithDistance.filter(c => c.distance !== null && c.distance <= 2)
    
    if (within2km.length > 0) {
      // If we found some nearby, show them
      displayedCentres = within2km
    } else {
      // 2. If none within 2km, fallback to showing the closest 3 centres regardless of distance
      displayedCentres = centresWithDistance.slice(0, 3)
      isFallback = true
    }
  }

  return (
    <section className="full-page-card">
      <div className="panel-heading" style={{ marginBottom: '20px' }}>
        <div>
          <h3>Relief Centres</h3>
          <p>Find nearby shelters and help points.</p>
        </div>
      </div>

      {/* SEARCH BAR */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', marginBottom: '25px' }}>
        <input
          type="text"
          className="fm-input"
          placeholder="Search area (e.g. Bandra, Mumbai) to find nearest shelters..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ flex: 1 }}
        />
        <button type="submit" className="primary-button" disabled={searching}>
          {searching ? 'Searching...' : 'Search Area'}
        </button>
        {searchCoords && (
          <button type="button" className="admin-btn admin-btn-ghost" onClick={clearSearch}>
            Clear
          </button>
        )}
      </form>

      {error && <div className="admin-error" style={{ marginBottom: '20px' }}>⚠ {error}</div>}

      {/* FALLBACK WARNING BANNER */}
      {isFallback && (
        <div className="report-banner report-banner-warning" style={{ background: '#fff3cd', color: '#856404', border: '1px solid #ffeeba', marginBottom: '20px' }}>
          ⚠ No shelters found within 2km of "{searchQuery}". Showing the closest available shelters below.
        </div>
      )}

      {loading ? (
        <p style={{ color: '#7b8c9c' }}>Loading relief centres…</p>
      ) : displayedCentres.length === 0 ? (
        <div className="admin-empty">
          <div className="admin-empty-icon">🏠</div>
          <h4>No relief centres available</h4>
          <p>There are currently no active shelters listed in the system.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {displayedCentres.map((centre) => (
            <div key={centre.id} style={{ 
              background: '#fff', 
              borderRadius: '12px', 
              padding: '20px', 
              boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
              border: '1px solid #eef2f6',
              position: 'relative'
            }}>
              
              {/* Distance Badge */}
              {centre.distance !== null && (
                <div style={{
                  position: 'absolute',
                  top: '-10px',
                  right: '15px',
                  // If fallback, make the badge orange/red to indicate it's far
                  background: isFallback ? '#c95424' : '#1b7a43', 
                  color: '#fff',
                  padding: '4px 10px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  📍 {centre.distance < 1 ? `${Math.round(centre.distance * 1000)}m` : `${centre.distance.toFixed(1)}km`} away
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px', marginTop: centre.distance !== null ? '5px' : '0' }}>
                <h4 style={{ margin: 0, fontSize: '18px', color: '#0f2b4c' }}>{centre.name}</h4>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  background: centre.status === 'open' ? '#e3f5eb' : centre.status === 'full' ? '#fcece3' : '#f1f3f5',
                  color: centre.status === 'open' ? '#1b7a43' : centre.status === 'full' ? '#c95424' : '#5c6b7a',
                  textTransform: 'uppercase'
                }}>
                  {centre.status}
                </span>
              </div>
              
              <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#5c6b7a', display: 'flex', gap: '8px' }}>
                <span>📍</span> {centre.address}
              </p>

              <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: '#4c5f70', borderTop: '1px solid #eef2f6', paddingTop: '15px' }}>
                <div>
                  <strong>Capacity:</strong> {centre.occupancy || 0} / {centre.capacity || '∞'}
                </div>
                {centre.contact && (
                  <div>
                    <strong>Contact:</strong> {centre.contact}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}