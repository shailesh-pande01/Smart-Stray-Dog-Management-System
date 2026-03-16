const express = require('express');
const router  = express.Router();
const {
  registerDog, getAllDogs, getDogByQR,
  getDogById, updateSterilization, addVaccination, updateDogProfile
} = require('../controllers/dogController');
const { protect } = require('../middleware/auth');

// Public routes (no auth needed)
router.get('/by-qr/:qrId', getDogByQR);
router.get('/:dogId',      getDogById);

// Admin-protected routes
router.post('/register',              protect, registerDog);
router.get('/',                       protect, getAllDogs);
router.put('/:dogId/profile',         protect, updateDogProfile);
router.put('/:dogId/sterilize',       protect, updateSterilization);
router.post('/:dogId/vaccinate',      protect, addVaccination);

module.exports = router;
