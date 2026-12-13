const express = require('express');
const router = express.Router();
const axios = require('axios');
const pool = require('../db');

// Helper function to calculate distance in meters between two coordinates
function getDistanceInMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

router.post('/', async (req, res) => {
  const { startLat, startLng, endLat, endLng } = req.body;

  try {
    // 1. Fetch all active floods from your database
    const [floods] = await pool.query('SELECT latitude, longitude FROM floods');
    
    // 2. Request the fastest route AND alternatives from OSRM
    const osrmUrl = `http://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson&alternatives=true`;
    const response = await axios.get(osrmUrl);
    
    const routes = response.data.routes; 
    if (!routes || routes.length === 0) {
      return res.status(404).json({ message: 'No route found.' });
    }

    const standardRoute = routes[0]; // The fastest/default route
    let safeRoute = null;
    let isSafe = false;

    // 3. Check each route to see if it's safe
    for (const route of routes) {
      let routeHasFlood = false;
      const coordinates = route.geometry.coordinates; // [lng, lat] array
      
      // Check every point on the route against every flood
      for (const [lng, lat] of coordinates) {
        for (const flood of floods) {
          
          // Calculate exact distance in meters
          const distance = getDistanceInMeters(
            lat, lng, 
            Number(flood.latitude), Number(flood.longitude)
          );
          
          // If the route passes within 100 meters of a flood, it's unsafe
          if (distance < 100) { 
            routeHasFlood = true;
            break; // Stop checking floods for this point
          }
        }
        if (routeHasFlood) break; // Stop checking this route
      }

      // If this route avoids all floods, we found our safe route!
      if (!routeHasFlood) {
        safeRoute = route;
        isSafe = true;
        break; // Stop checking alternatives
      }
    }

    // 4. Prepare the response based on what we found
    if (isSafe) {
      // Calculate if the safe route is longer than the usual route
      const extraDistance = safeRoute.distance - standardRoute.distance;
      const isLonger = extraDistance > 300; // Flag as longer if it adds >300 meters (0.3 km)

      res.json({
        route: safeRoute, 
        isSafe: true,
        isLonger: isLonger,
        extraDistance: isLonger ? (extraDistance / 1000).toFixed(1) : 0,
        message: isLonger ? 'A safer alternative route was found.' : 'Your route is clear.'
      });
    } else {
      // No safe route found (all alternatives hit a flood)
      res.json({
        route: standardRoute, 
        isSafe: false,
        isLonger: false,
        extraDistance: 0,
        message: 'No fully safe route found. Please review the flood zones.'
      });
    }

  } catch (error) {
    console.error('Routing error:', error.message);
    res.status(500).json({ message: 'Failed to calculate route.' });
  }
});

module.exports = router;