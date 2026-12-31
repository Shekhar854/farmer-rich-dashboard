const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/authRoutes');
const farmRoutes = require('./routes/farmRoutes');
const cropRoutes = require('./routes/cropRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const marketRoutes = require('./routes/marketRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Farmer Rich Dashboard API is running.' });
});

app.use('/api/auth', authRoutes);
app.use('/api', farmRoutes); // /api/dashboard, /api/farm
app.use('/api/crops', cropRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/market', marketRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
