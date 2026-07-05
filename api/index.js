const mongoose = require('mongoose');
const app = require('../server/index');

let isConnected = false;

const connectDB = async () => {
  if (isConnected) {
    return;
  }
  try {
    const db = await mongoose.connect(process.env.MONGO_URI);
    isConnected = db.connections[0].readyState === 1;
    console.log('✓ MongoDB connected (Vercel Serverless)');
  } catch (error) {
    console.error('✗ MongoDB connection failed:', error.message);
  }
};

module.exports = async (req, res) => {
  await connectDB();
  return app(req, res);
};
