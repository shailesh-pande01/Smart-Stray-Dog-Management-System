// Dog Model - stores all information about registered stray dogs
const mongoose = require('mongoose');

// Each vaccination record entry
const vaccinationSchema = new mongoose.Schema({
  vaccineName: { type: String, required: true },
  date:        { type: Date, required: true },
  nextDueDate: { type: Date },
  notes:       { type: String },
}, { _id: false });

const dogSchema = new mongoose.Schema({
  dogId:   { type: String, required: true, unique: true }, // e.g. DOG001
  qrId:    { type: String, required: true, unique: true }, // linked QR code

  // Basic info
  photo:   { type: String, default: '' }, // base64 image string
  gender:  { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
  age:     { type: String, default: '' }, // e.g. "2 years", "6 months"
  colors:  { type: [String], default: [] }, // e.g. ['black', 'white']
  ward:    { type: String, default: '' }, // municipality ward number

  // Location where dog was caught
  captureLocation: {
    latitude:  { type: Number, default: null },
    longitude: { type: Number, default: null },
    address:   { type: String, default: '' },
  },

  // Medical records
  sterilized:        { type: Boolean, default: false },
  sterilizationDate: { type: Date, default: null },
  vaccinationRecords: [vaccinationSchema],

  // Health information
  healthStatus: { type: String, default: 'Normal' },
  healthNotes:  { type: String, default: '' },

  // Status
  status: { type: String, enum: ['captured', 'sterilized', 'released'], default: 'captured' },

}, { timestamps: true });

module.exports = mongoose.model('Dog', dogSchema);
