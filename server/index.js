// ===================================================
// Smart Stray Dog Management System - Server Entry
// ===================================================
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// --- Middleware ---
app.use(cors());
app.use(express.json({ limit: '10mb' })); // allow base64 photo uploads
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// --- Routes ---
app.use('/api/admin',   require('./routes/adminRoutes'));
app.use('/api/dogs',    require('./routes/dogRoutes'));
app.use('/api/qr',      require('./routes/qrRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));

// Health check
app.get('/', (req, res) => res.json({ message: 'Stray Dog API running ✓' }));

// --- Connect to MongoDB and Start ---
const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✓ MongoDB connected');
    app.listen(PORT, () => console.log(`✓ Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('✗ MongoDB connection failed:', err.message);
    process.exit(1);
  });
