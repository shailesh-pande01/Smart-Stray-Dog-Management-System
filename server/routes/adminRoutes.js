const express = require('express');
const router  = express.Router();
const { login, getDashboard } = require('../controllers/adminController');
const { protect } = require('../middleware/auth');

router.post('/login',     login);
router.get('/dashboard',  protect, getDashboard);

module.exports = router;
