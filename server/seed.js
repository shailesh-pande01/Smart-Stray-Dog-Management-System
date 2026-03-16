// =========================================
// Seed File - Creates demo admin + demo dog
// Run: node seed.js
// =========================================
require('dotenv').config();
const mongoose = require('mongoose');
const Admin    = require('./models/Admin');
const Dog      = require('./models/Dog');
const QR       = require('./models/QR');
const Report   = require('./models/Report');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    Admin.deleteMany(),
    Dog.deleteMany(),
    QR.deleteMany(),
    Report.deleteMany(),
  ]);
  console.log('Cleared existing data');

  // Create admin user
  await Admin.create({ email: 'admin@ngo.org', password: 'admin123', name: 'NGO Admin' });
  console.log('✓ Admin created  →  email: admin@ngo.org  |  password: admin123');

  // Create QR codes (one used, some unused)
  const qr1 = await QR.create({ qrId: 'QR-2024-001', status: 'assigned', dogId: 'DOG001' });
  await QR.create({ qrId: 'QR-2024-002', status: 'unused' });
  await QR.create({ qrId: 'QR-2024-003', status: 'unused' });
  console.log('✓ QR codes created');

  // Create demo dog
  const today = new Date();
  const nextMonth = new Date(today);
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  const pastDate = new Date(today);
  pastDate.setMonth(pastDate.getMonth() - 2);

  await Dog.create({
    dogId: 'DOG001',
    qrId:  'QR-2024-001',
    photo: '',
    gender: 'female',
    age:    '2 years',
    breed:  'Indian Pariah',
    colors: ['brown', 'white'],
    ward:   'Ward 7',
    captureLocation: {
      latitude:  18.5204,
      longitude: 73.8567,
      address:   'Shivajinagar, Pune'
    },
    sterilized:        true,
    sterilizationDate: pastDate,
    status: 'released',
    vaccinationRecords: [
      {
        vaccineName: 'Anti-Rabies',
        date:        pastDate,
        nextDueDate: nextMonth,
        notes:       'First dose administered at shelter',
      }
    ]
  });
  console.log('✓ Demo dog created  →  ID: DOG001  |  QR: QR-2024-001');

  // Create a sample report
  await Report.create({
    reportId:    'RPT001',
    dogId:       'DOG001',
    issueType:   'injured',
    description: 'Dog seen limping near the park',
    location: {
      latitude:  18.5210,
      longitude: 73.8570,
      address:   'Near Central Park, Shivajinagar'
    },
    status: 'pending',
  });
  console.log('✓ Sample report created');

  console.log('\n🎉 Seed complete! You can now run the app.');
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
