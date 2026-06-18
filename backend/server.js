require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/restaurants', require('./routes/restaurants'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/upload', require('./routes/upload'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.get('/api/health/db', async (req, res) => {
  try {
    const { getPool } = require('./config/db');
    const pool = await getPool();
    const result = await pool.request().query('SELECT 1 AS ok');
    res.json({
      status: 'ok',
      db: result.recordset[0].ok === 1 ? 'connected' : 'unknown',
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      code: err.code || err.originalError?.code || 'UNKNOWN',
      message: err.message,
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`FoodFlow API running on port ${PORT}`));
