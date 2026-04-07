// Fix database and reset drugId counter
const mongoose = require('mongoose');
require('dotenv').config();

const Drug = require('./src/models/Drug');

async function fixDatabase() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/drug-supply-chain';
    console.log('Connecting to MongoDB:', mongoUri);
    
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Delete ALL drugs to reset
    const deleteResult = await Drug.deleteMany({});
    console.log(`✅ Deleted ${deleteResult.deletedCount} drug entries`);

    // Drop all indexes
    try {
      await Drug.collection.dropIndexes();
      console.log('✅ Dropped all indexes');
    } catch (err) {
      console.log('⚠️  Could not drop indexes:', err.message);
    }

    // Verify database is clean
    const count = await Drug.countDocuments();
    console.log(`📊 Total drugs in database: ${count}`);
    
    if (count === 0) {
      console.log('✅ Database is clean and ready for new batches');
    }

    await mongoose.connection.close();
    console.log('✅ Database cleanup completed');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixDatabase();
