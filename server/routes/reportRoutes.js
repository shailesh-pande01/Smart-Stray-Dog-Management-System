const express = require('express');
const router  = express.Router();
const { submitReport, getAllReports, updateReportStatus } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.post('/',                      submitReport);           // public
router.get('/',                       protect, getAllReports);
router.put('/:reportId/status',       protect, updateReportStatus);

module.exports = router;
