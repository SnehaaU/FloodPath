const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET all relief centres (for users and admins)
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM relief_centres');
    res.json({ centres: rows }); 
  } catch (error) {
    console.error('Error fetching relief centres:', error);
    res.status(500).json({ message: 'Database error.' });
  }
});

// POST a new relief centre (from Admin)
router.post('/', async (req, res) => {
  const { name, address, latitude, longitude, capacity, occupancy, status, contact } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO relief_centres (name, address, latitude, longitude, capacity, occupancy, status, contact) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, address, latitude, longitude, capacity, occupancy, status, contact]
    );
    res.status(201).json({ message: 'Centre added', id: result.insertId });
  } catch (error) {
    console.error('Error adding centre:', error);
    res.status(500).json({ message: 'Database error.' });
  }
});

module.exports = router;