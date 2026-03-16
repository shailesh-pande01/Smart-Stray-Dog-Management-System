// Admin Controller - login and get dashboard stats
const jwt   = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Dog   = require('../models/Dog');
const Report = require('../models/Report');

// Generate JWT token
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/admin/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });

    if (!admin || !(await admin.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: generateToken(admin._id),
      name:  admin.name,
      email: admin.email,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/dashboard - summary stats for admin dashboard
const getDashboard = async (req, res) => {
  try {
    const totalDogs      = await Dog.countDocuments();
    const sterilizedDogs = await Dog.countDocuments({ sterilized: true });
    const pendingReports = await Report.countDocuments({ status: 'pending' });

    // Dogs with a vaccination record where nextDueDate <= today
    const today = new Date();
    const allDogs = await Dog.find({ 'vaccinationRecords.0': { $exists: true } });
    let vaccinationDue = 0;
    allDogs.forEach(dog => {
      const lastVac = dog.vaccinationRecords[dog.vaccinationRecords.length - 1];
      if (lastVac?.nextDueDate && new Date(lastVac.nextDueDate) <= today) {
        vaccinationDue++;
      }
    });

    res.json({ totalDogs, sterilizedDogs, vaccinationDue, pendingReports });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { login, getDashboard };
