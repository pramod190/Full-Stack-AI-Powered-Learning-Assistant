const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.NODE_ENV === 'test'
    ? process.env.MONGODB_URI_TEST
    : process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-learning-assistant';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000
    });
    if (process.env.NODE_ENV !== 'test') {
      console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    }
    return conn;
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
    throw err;
  }
};

module.exports = connectDB;
