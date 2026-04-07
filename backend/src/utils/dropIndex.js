// Utility script to drop the walletAddress unique index
require('dotenv').config();
const mongoose = require('mongoose');

const dropWalletIndex = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Drop the unique index on walletAddress
    const result = await mongoose.connection.collection('users').dropIndex('walletAddress_1');
    console.log('✅ Successfully dropped walletAddress_1 index:', result);

    console.log('\n✅ Index migration complete!');
    process.exit(0);
  } catch (error) {
    if (error.message.includes('index not found')) {
      console.log('ℹ️  Index walletAddress_1 does not exist (already dropped or never created)');
      process.exit(0);
    }
    console.error('❌ Error dropping index:', error.message);
    process.exit(1);
  }
};

dropWalletIndex();
