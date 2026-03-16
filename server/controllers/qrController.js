// QR Controller - generate and list QR codes
const QRCode = require('qrcode');
const QR     = require('../models/QR');

// Generate a unique QR ID like QR-2024-001
const generateQRId = async () => {
  const year  = new Date().getFullYear();
  const count = await QR.countDocuments();
  const num   = String(count + 1).padStart(3, '0');
  return `QR-${year}-${num}`;
};

// POST /api/qr/generate  — generates N QR codes
const generateQRCodes = async (req, res) => {
  try {
    const { count = 1 } = req.body; // how many to generate
    const created = [];

    for (let i = 0; i < count; i++) {
      const qrId = await generateQRId();

      // The QR code content is the URL workers will scan
      // In production replace localhost with your actual domain
      const qrUrl = `http://localhost:5173/dog/${qrId}`;

      // Generate QR as base64 PNG image
      const qrImage = await QRCode.toDataURL(qrUrl, {
        width: 300,
        margin: 2,
        color: { dark: '#1a1a2e', light: '#ffffff' }
      });

      const qr = await QR.create({ qrId });
      created.push({ qrId, qrImage, qrUrl });
    }

    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/qr — list all QR codes
const getAllQR = async (req, res) => {
  try {
    const qrList = await QR.find().sort({ createdAt: -1 });
    res.json(qrList);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/qr/:qrId/status — check if QR is unused or assigned
const getQRStatus = async (req, res) => {
  try {
    const qr = await QR.findOne({ qrId: req.params.qrId });
    if (!qr) return res.status(404).json({ message: 'QR not found' });
    res.json(qr);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { generateQRCodes, getAllQR, getQRStatus };
