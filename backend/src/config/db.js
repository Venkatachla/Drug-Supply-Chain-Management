// Database configuration
require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/drug-supply-chain';

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(MONGODB_URI, {
      retryWrites: true,
      w: 'majority',
    });

    console.log(`✅ MongoDB Connected: ${connection.connection.host}`);
    console.log(`📊 Database: ${connection.connection.db.databaseName}`);
    return connection;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
