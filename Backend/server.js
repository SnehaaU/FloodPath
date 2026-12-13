const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes   = require('./routes/auth');
const adminRoutes  = require('./routes/admin');
const floodRoutes  = require('./routes/floods');
const reportRoutes = require('./routes/reports');
const routeRoutes  = require('./routes/route');
const alertRoutes  = require('./routes/alerts'); 
const userRoutes = require('./routes/users');


const reliefCentreRoutes = require('./routes/reliefCentres');

const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174'
  ]
}));
app.use(express.json());

app.use('/api/auth',    authRoutes);
app.use('/api/admin',   adminRoutes);
app.use('/api/floods',  floodRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/route',   routeRoutes);
app.use('/api/alerts',  alertRoutes);
app.use('/api/users', userRoutes);

// --- ADDED RELIEF CENTRES ENDPOINT ---
app.use('/api/relief-centres', reliefCentreRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'FloodPath backend is running!' });
});

app.get('/api/db-test', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT DATABASE() AS databaseName');
    res.json({
      message: 'MySQL connected successfully!',
      database: rows[0].databaseName
    });
  } catch (error) {
    console.error('Database connection error:', error.message);
    res.status(500).json({
      message: 'Database connection failed. Check your MySQL settings.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`FloodPath backend running at http://localhost:${PORT}`);
});