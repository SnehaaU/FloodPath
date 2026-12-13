// backend/routes/admin.js
const express = require('express')
const pool = require('../db')
const requireAdmin = require('../middleware/requireAdmin')

const router = express.Router()

/**
 * GET /api/admin/stats
 * Returns overview numbers for the admin dashboard.
 */
router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const [
      [floodRows],
      [highRiskRows],
      [roadRows],
      [reliefRows],
      [pendingRows]
    ] = await Promise.all([
      pool.execute('SELECT COUNT(*) AS c FROM floods'),
      pool.execute(
        "SELECT COUNT(*) AS c FROM floods WHERE severity IN ('high','critical')"
      ),
      pool.execute(
        "SELECT COUNT(*) AS c FROM floods WHERE road_status IN ('flooded','blocked')"
      ),
      pool.execute(
        "SELECT COUNT(*) AS c FROM relief_centres WHERE status = 'open'"
      ),
      pool.execute(
        'SELECT COUNT(*) AS c FROM pending_reports WHERE reviewed = 0'
      )
    ])

    return res.json({
      totalFloods:     floodRows[0].c,
      activeHighRisk:  highRiskRows[0].c,
      affectedRoads:   roadRows[0].c,
      availableRelief: reliefRows[0].c,
      pendingReports:  pendingRows[0].c
    })
  } catch (error) {
    console.error('Admin stats error:', error.message)
    return res.status(500).json({
      message: 'Could not load admin stats.'
    })
  }
})

module.exports = router