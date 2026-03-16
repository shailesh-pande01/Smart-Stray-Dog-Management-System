const express = require('express');
const router  = express.Router();
const { generateQRCodes, getAllQR, getQRStatus } = require('../controllers/qrController');
const { protect } = require('../middleware/auth');

router.post('/generate',   protect, generateQRCodes);
router.get('/',            protect, getAllQR);
router.get('/:qrId/status', getQRStatus); // public — scanned by anyone

module.exports = router;
