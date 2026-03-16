// Dog Controller - register, fetch, and update dog records
const Dog = require('../models/Dog');
const QR  = require('../models/QR');

// Generate dog ID like DOG001
const generateDogId = async () => {
  const count = await Dog.countDocuments();
  return `DOG${String(count + 1).padStart(3, '0')}`;
};

// POST /api/dogs/register — register a new dog (links to a QR code)
const registerDog = async (req, res) => {
  try {
    const { qrId, photo, gender, age, colors, ward, captureLocation, healthStatus, healthNotes } = req.body;

    // Check QR exists and is unused
    const qr = await QR.findOne({ qrId });
    if (!qr)               return res.status(404).json({ message: 'QR code not found' });
    if (qr.status !== 'unused') return res.status(400).json({ message: 'QR already assigned to a dog' });

    const dogId = await generateDogId();

    const dog = await Dog.create({
      dogId, qrId, photo, gender, age,
      colors: colors || [],
      ward, captureLocation,
      healthStatus: healthStatus || 'Normal',
      healthNotes:  healthNotes  || '',
    });

    // Mark QR as assigned
    await QR.findOneAndUpdate({ qrId }, { status: 'assigned', dogId });

    res.status(201).json(dog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/dogs — list all dogs (admin)
const getAllDogs = async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};
    if (search) {
      query = {
        $or: [
          { dogId: { $regex: search, $options: 'i' } },
          { ward:  { $regex: search, $options: 'i' } },
          { qrId:  { $regex: search, $options: 'i' } },
        ]
      };
    }
    const dogs = await Dog.find(query).sort({ createdAt: -1 });
    res.json(dogs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/dogs/by-qr/:qrId — get dog by QR ID (public scan)
const getDogByQR = async (req, res) => {
  try {
    const dog = await Dog.findOne({ qrId: req.params.qrId });
    if (!dog) {
      // QR exists but no dog yet → return status for registration prompt
      const qr = await QR.findOne({ qrId: req.params.qrId });
      if (qr && qr.status === 'unused') {
        return res.status(200).json({ status: 'unused', qrId: req.params.qrId });
      }
      return res.status(404).json({ message: 'Dog not found' });
    }
    res.json(dog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/dogs/:dogId — get single dog by dogId
const getDogById = async (req, res) => {
  try {
    const dog = await Dog.findOne({ dogId: req.params.dogId });
    if (!dog) return res.status(404).json({ message: 'Dog not found' });
    res.json(dog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/dogs/:dogId/sterilize — mark dog as sterilized
const updateSterilization = async (req, res) => {
  try {
    const { sterilizationDate } = req.body;
    const dog = await Dog.findOneAndUpdate(
      { dogId: req.params.dogId },
      { sterilized: true, sterilizationDate: sterilizationDate || new Date(), status: 'sterilized' },
      { new: true }
    );
    if (!dog) return res.status(404).json({ message: 'Dog not found' });
    res.json(dog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/dogs/:dogId/vaccinate — add a vaccination record
const addVaccination = async (req, res) => {
  try {
    const { vaccineName, date, nextDueDate, notes } = req.body;
    const dog = await Dog.findOneAndUpdate(
      { dogId: req.params.dogId },
      { $push: { vaccinationRecords: { vaccineName, date, nextDueDate, notes } } },
      { new: true }
    );
    if (!dog) return res.status(404).json({ message: 'Dog not found' });
    res.json(dog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/dogs/:dogId/profile — update basic dog profile fields
const updateDogProfile = async (req, res) => {
  try {
    const allowed = ['photo', 'gender', 'age', 'colors', 'ward', 'status', 'healthStatus', 'healthNotes'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    const dog = await Dog.findOneAndUpdate(
      { dogId: req.params.dogId },
      updates,
      { new: true }
    );
    if (!dog) return res.status(404).json({ message: 'Dog not found' });
    res.json(dog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { registerDog, getAllDogs, getDogByQR, getDogById, updateSterilization, addVaccination, updateDogProfile };
