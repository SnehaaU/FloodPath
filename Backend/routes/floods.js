// backend/routes/floods.js
const express = require('express')
const pool = require('../db')
const requireAdmin = require('../middleware/requireAdmin')

const router = express.Router()

/* ============================================================
   PUBLIC ENDPOINT
   ============================================================ */

/**
 * GET /api/floods
 * Public — used by the user map. Returns all confirmed floods.
 */
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT
        id, location, latitude, longitude, road_name,
        road_status, severity, water_level, description,
        source, created_at
      FROM floods
      ORDER BY created_at DESC
    `)

    return res.json({ floods: rows })
  } catch (error) {
    console.error('List floods error:', error.message)
    return res.status(500).json({
      message: 'Could not load flood data.'
    })
  }
})

/* ============================================================
   ADMIN-ONLY ENDPOINTS
   ============================================================ */

/**
 * POST /api/floods
 * Admin — add a new confirmed flood report.
 */
router.post('/', requireAdmin, async (req, res) => {
  try {
    const {
      location,
      latitude,
      longitude,
      road_name,
      road_status,
      severity,
      water_level,
      description,
      source
    } = req.body

    // Validate required fields
    if (!location?.trim()) {
      return res.status(400).json({
        message: 'Location is required.'
      })
    }

    if (!['open', 'flooded', 'blocked'].includes(road_status)) {
      return res.status(400).json({
        message: 'Invalid road status.'
      })
    }

    if (!['low', 'medium', 'high', 'critical'].includes(severity)) {
      return res.status(400).json({
        message: 'Invalid severity level.'
      })
    }

    const lat = latitude === '' || latitude === undefined ? null : Number(latitude)
    const lng = longitude === '' || longitude === undefined ? null : Number(longitude)
    const wl  = water_level === '' || water_level === undefined ? null : Number(water_level)

    if (lat !== null && (isNaN(lat) || lat < -90 || lat > 90)) {
      return res.status(400).json({ message: 'Invalid latitude.' })
    }
    if (lng !== null && (isNaN(lng) || lng < -180 || lng > 180)) {
      return res.status(400).json({ message: 'Invalid longitude.' })
    }

    const [result] = await pool.execute(
      `INSERT INTO floods
        (location, latitude, longitude, road_name, road_status,
         severity, water_level, description, source)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        location.trim(),
        lat,
        lng,
        road_name?.trim() || null,
        road_status,
        severity,
        wl,
        description?.trim() || null,
        source?.trim() || null
      ]
    )

    return res.status(201).json({
      message: 'Flood report added.',
      id: result.insertId
    })
  } catch (error) {
    console.error('Add flood error:', error.message)
    return res.status(500).json({
      message: 'Could not save flood report.'
    })
  }
})

/**
 * PUT /api/floods/:id
 * Admin — update an existing flood report.
 */
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const {
      location,
      latitude,
      longitude,
      road_name,
      road_status,
      severity,
      water_level,
      description,
      source
    } = req.body

    if (!location?.trim()) {
      return res.status(400).json({ message: 'Location is required.' })
    }

    if (!['open', 'flooded', 'blocked'].includes(road_status)) {
      return res.status(400).json({ message: 'Invalid road status.' })
    }

    if (!['low', 'medium', 'high', 'critical'].includes(severity)) {
      return res.status(400).json({ message: 'Invalid severity level.' })
    }

    const [existing] = await pool.execute(
      'SELECT id FROM floods WHERE id = ?',
      [id]
    )

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Flood report not found.' })
    }

    const lat = latitude === '' || latitude === undefined ? null : Number(latitude)
    const lng = longitude === '' || longitude === undefined ? null : Number(longitude)
    const wl  = water_level === '' || water_level === undefined ? null : Number(water_level)

    await pool.execute(
      `UPDATE floods SET
        location = ?,
        latitude = ?,
        longitude = ?,
        road_name = ?,
        road_status = ?,
        severity = ?,
        water_level = ?,
        description = ?,
        source = ?
       WHERE id = ?`,
      [
        location.trim(),
        lat,
        lng,
        road_name?.trim() || null,
        road_status,
        severity,
        wl,
        description?.trim() || null,
        source?.trim() || null,
        id
      ]
    )

    return res.json({ message: 'Flood report updated.' })
  } catch (error) {
    console.error('Update flood error:', error.message)
    return res.status(500).json({
      message: 'Could not update flood report.'
    })
  }
})

/**
 * DELETE /api/floods/:id
 * Admin — remove a flood report.
 */
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params

    const [result] = await pool.execute(
      'DELETE FROM floods WHERE id = ?',
      [id]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Flood report not found.' })
    }

    return res.json({ message: 'Flood report deleted.' })
  } catch (error) {
    console.error('Delete flood error:', error.message)
    return res.status(500).json({
      message: 'Could not delete flood report.'
    })
  }
})

module.exports = router