// QR Model - tracks generated QR codes and their status
const mongoose = require('mongoose');

const qrSchema = new mongoose.Schema({
  qrId:   { type: String, required: true, unique: true }, // e.g. QR-2024-001
  status: { type: String, enum: ['unused', 'assigned'], default: 'unused' },
  dogId:  { type: String, default: null }, // linked after dog registration
}, { timestamps: true });

module.exports = mongoose.model('QR', qrSchema);
