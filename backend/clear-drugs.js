// Clear duplicate drugs from database
const mongoose = require('mongoose');
require('dotenv').config();

const Drug = require('./src/models/Drug');

async function clearDuplicates() {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/drug-supply-chain';
    console.log('Connecting to MongoDB:', mongoUri);
    
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Delete all drugs with duplicate batch numbers
    const result = await Drug.deleteMany({ batchNumber: 'BATCH-098' });
    console.log(`✅ Deleted ${result.deletedCount} duplicate drug entries`);

    // Drop the batchNumber unique index
    try {
      await Drug.collection.dropIndex('batchNumber_1');
      console.log('✅ Dropped batchNumber unique index');
    } catch (err) {
      console.log('⚠️  Index might not exist:', err.message);
    }

    // Recreate the unique index
    await Drug.collection.createIndex({ batchNumber: 1 }, { unique: true });
    console.log('✅ Recreated batchNumber unique index');

    // Show remaining drugs
    const count = await Drug.countDocuments();
    console.log(`📊 Total drugs in database: ${count}`);

    await mongoose.connection.close();
    console.log('✅ Database operations completed');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

clearDuplicates();
