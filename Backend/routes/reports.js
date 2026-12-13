// backend/routes/reports.js
const express = require('express')
const pool = require('../db')
const requireAdmin = require('../middleware/requireAdmin')

const router = express.Router()

/* ============================================================
   USER-FACING ENDPOINTS
   ============================================================ */

/**
 * POST /api/reports
 * User — submit a flood report for admin review.
 * Uses the 'x-user-email' header to record the submitter.
 */
router.post('/', async (req, res) => {
  try {
    const submitterEmail = req.header('x-user-email') || null

    const {
      location,
      latitude,
      longitude,
      road_name,
      road_status,
      severity,
      water_level,
      description
    } = req.body

    // Basic validation
    if (!location?.trim()) {
      return res.status(400).json({ message: 'Location is required.' })
    }

    if (!['open', 'flooded', 'blocked'].includes(road_status)) {
      return res.status(400).json({ message: 'Invalid road status.' })
    }

    if (!['low', 'medium', 'high', 'critical'].includes(severity)) {
      return res.status(400).json({ message: 'Invalid severity level.' })
    }

    // Look up the submitter's user id (if a matching account exists)
    let submittedBy = null
    if (submitterEmail) {
      const [users] = await pool.execute(
        'SELECT id FROM users WHERE email = ?',
        [submitterEmail]
      )
      if (users.length > 0) submittedBy = users[0].id
    }

    const lat = latitude === '' || latitude === undefined ? null : Number(latitude)
    const lng = longitude === '' || longitude === undefined ? null : Number(longitude)
    const wl  = water_level === '' || water_level === undefined ? null : Number(water_level)

    const [result] = await pool.execute(
      `INSERT INTO pending_reports
        (location, latitude, longitude, road_name, road_status,
         severity, water_level, description, submitted_by)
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
        submittedBy
      ]
    )

    return res.status(201).json({
      message: 'Report submitted. An admin will review it shortly.',
      id: result.insertId
    })
  } catch (error) {
    console.error('Submit report error:', error.message)
    return res.status(500).json({
      message: 'Could not submit report.'
    })
  }
})

/* ============================================================
   ADMIN-ONLY ENDPOINTS
   ============================================================ */

/**
 * GET /api/reports/pending
 * Admin — list all unverified user submissions.
 */
router.get('/pending', requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT
        p.id, p.location, p.latitude, p.longitude, p.road_name,
        p.road_status, p.severity, p.water_level, p.description,
        p.reviewed, p.review_action, p.created_at,
        u.full_name AS submitter_name,
        u.email     AS submitter_email
      FROM pending_reports p
      LEFT JOIN users u ON u.id = p.submitted_by
      WHERE p.reviewed = 0
      ORDER BY p.created_at DESC
    `)

    return res.json({ reports: rows })
  } catch (error) {
    console.error('List pending reports error:', error.message)
    return res.status(500).json({
      message: 'Could not load pending reports.'
    })
  }
})

/**
 * POST /api/reports/:id/approve
 * Admin — approve a report. Copies it into `floods`, marks original reviewed.
 */
router.post('/:id/approve', requireAdmin, async (req, res) => {
  const connection = await pool.getConnection()
  try {
    const { id } = req.params

    await connection.beginTransaction()

    // 1. Fetch the pending report
    const [rows] = await connection.execute(
      'SELECT * FROM pending_reports WHERE id = ? AND reviewed = 0',
      [id]
    )

    if (rows.length === 0) {
      await connection.rollback()
      return res.status(404).json({
        message: 'Report not found or already reviewed.'
      })
    }

    const r = rows[0]

    // 2. Insert into confirmed floods
    await connection.execute(
      `INSERT INTO floods
        (location, latitude, longitude, road_name, road_status,
         severity, water_level, description, source, reported_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        r.location,
        r.latitude,
        r.longitude,
        r.road_name,
        r.road_status,
        r.severity,
        r.water_level,
        r.description,
        'User submission (approved)',
        r.submitted_by
      ]
    )

    // 3. Mark pending report as reviewed & approved
    await connection.execute(
      `UPDATE pending_reports
       SET reviewed = 1, review_action = 'approved'
       WHERE id = ?`,
      [id]
    )

    await connection.commit()

    return res.json({ message: 'Report approved and added to the map.' })
  } catch (error) {
    await connection.rollback()
    console.error('Approve report error:', error.message)
    return res.status(500).json({
      message: 'Could not approve report.'
    })
  } finally {
    connection.release()
  }
})

/**
 * POST /api/reports/:id/reject
 * Admin — reject a report. Marks it reviewed but does not copy to floods.
 */
router.post('/:id/reject', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params

    const [result] = await pool.execute(
      `UPDATE pending_reports
       SET reviewed = 1, review_action = 'rejected'
       WHERE id = ? AND reviewed = 0`,
      [id]
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Report not found or already reviewed.'
      })
    }

    return res.json({ message: 'Report rejected.' })
  } catch (error) {
    console.error('Reject report error:', error.message)
    return res.status(500).json({
      message: 'Could not reject report.'
    })
  }
})

module.exports = router