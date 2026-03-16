// Report Controller - citizen issue reports
const Report = require('../models/Report');

// Generate report ID
const generateReportId = async () => {
  const count = await Report.countDocuments();
  return `RPT${String(count + 1).padStart(3, '0')}`;
};

// POST /api/reports — submit citizen report (public)
const submitReport = async (req, res) => {
  try {
    const { dogId, issueType, description, photo, location } = req.body;
    const reportId = await generateReportId();

    const report = await Report.create({
      reportId, dogId, issueType, description, photo, location
    });

    res.status(201).json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/reports — list all reports (admin)
const getAllReports = async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/reports/:reportId/status — update report status (admin)
const updateReportStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const report = await Report.findOneAndUpdate(
      { reportId: req.params.reportId },
      { status },
      { new: true }
    );
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { submitReport, getAllReports, updateReportStatus };
