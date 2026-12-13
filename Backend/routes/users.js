const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET all users
router.get('/', async (req, res) => {
  try {
    // We use 'full_name AS name' so the frontend still receives it as 'name'
    const [users] = await pool.query(
      'SELECT id, full_name AS name, email, role, created_at FROM Users ORDER BY created_at DESC'
    );
    res.json({ users });
  } catch (error) {
    console.error('🔥 DATABASE ERROR:', error);
    res.status(500).json({ message: error.message || 'Database error.' });
  }
});

// DELETE a user
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM Users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: error.message || 'Database error.' });
  }
});

// UPDATE user role
router.put('/:id/role', async (req, res) => {
  const { role } = req.body;
  try {
    await pool.query('UPDATE Users SET role = ? WHERE id = ?', [role, req.params.id]);
    res.json({ message: 'User role updated' });
  } catch (error) {
    console.error('Error updating role:', error);
    res.status(500).json({ message: error.message || 'Database error.' });
  }
});

module.exports = router;