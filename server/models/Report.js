// Report Model - citizen issue reports submitted via QR scan
const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportId:    { type: String, required: true, unique: true }, // e.g. RPT001
  dogId:       { type: String, default: null }, // optional - if scanned from dog QR
  issueType:   {
    type: String,
    enum: ['aggressive', 'injured', 'sick', 'lost_collar', 'other'],
    required: true
  },
  description: { type: String, default: '' },
  photo:       { type: String, default: '' }, // base64
  location: {
    latitude:  { type: Number },
    longitude: { type: Number },
    address:   { type: String, default: '' },
  },
  status: { type: String, enum: ['pending', 'reviewed', 'resolved'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
