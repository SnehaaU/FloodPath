const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET all relief centres
router.get('/', async (req, res) => {
  try {
    // We use 'AS' to rename 'current_occupancy' to 'occupancy' and 'contact_phone' to 'contact'
    // This way, your React frontend doesn't need any changes to display the data!
    const [rows] = await pool.query(`
      SELECT 
        id, name, address, latitude, longitude, capacity, status, facilities,
        current_occupancy AS occupancy, 
        contact_phone AS contact, 
        contact_email, 
        created_at 
      FROM relief_centres
    `);
    res.json({ centres: rows }); 
  } catch (error) {
    console.error('Error fetching relief centres:', error);
    res.status(500).json({ message: 'Database error.' });
  }
});

// POST a new relief centre
router.post('/', async (req, res) => {
  const { 
    name, address, latitude, longitude, capacity, 
    occupancy, status, contact, contact_email, facilities 
  } = req.body;
  
  try {
    // Convert empty strings to 0 so MySQL doesn't crash on INT columns
    const safeCapacity = capacity === '' || capacity === undefined ? 0 : capacity;
    const safeOccupancy = occupancy === '' || occupancy === undefined ? 0 : occupancy;

    const [result] = await pool.query(
      `INSERT INTO relief_centres 
      (name, address, latitude, longitude, capacity, current_occupancy, status, contact_phone, contact_email, facilities) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, 
        address, 
        latitude, 
        longitude, 
        safeCapacity, 
        safeOccupancy, 
        status, 
        contact || null,           // Maps to contact_phone
        contact_email || null,     // Maps to contact_email
        facilities || null         // Maps to facilities
      ]
    );
    
    res.status(201).json({ message: 'Centre added', id: result.insertId });
  } catch (error) {
    console.error('🔥 DATABASE ERROR:', error);
    res.status(500).json({ message: error.message || 'Database error.' });
  }
});

// UPDATE a relief centre
router.put('/:id', async (req, res) => {
  const { 
    name, address, latitude, longitude, capacity, 
    occupancy, status, contact, contact_email, facilities 
  } = req.body;
  
  try {
    const safeCapacity = capacity === '' || capacity === undefined ? 0 : capacity;
    const safeOccupancy = occupancy === '' || occupancy === undefined ? 0 : occupancy;

    await pool.query(
      `UPDATE relief_centres 
       SET name=?, address=?, latitude=?, longitude=?, capacity=?, current_occupancy=?, status=?, contact_phone=?, contact_email=?, facilities=? 
       WHERE id=?`,
      [
        name, 
        address, 
        latitude, 
        longitude, 
        safeCapacity, 
        safeOccupancy, 
        status, 
        contact || null, 
        contact_email || null, 
        facilities || null, 
        req.params.id
      ]
    );
    res.json({ message: 'Centre updated' });
  } catch (error) {
    console.error('Error updating centre:', error);
    res.status(500).json({ message: error.message || 'Database error.' });
  }
});

// DELETE a relief centre
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM relief_centres WHERE id = ?', [req.params.id]);
    res.json({ message: 'Centre deleted' });
  } catch (error) {
    console.error('Error deleting centre:', error);
    res.status(500).json({ message: 'Database error.' });
  }
});

module.exports = router;