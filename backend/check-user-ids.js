const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/drug-supply-chain';

async function checkUserIds() {
  try {
    await mongoose.connect(MONGODB_URI);
    
    const userSchema = new mongoose.Schema({}, { strict: false });
    const User = mongoose.model('User', userSchema, 'users');

    const users = await User.find({ role: { $in: ['DISTRIBUTOR', 'PHARMACY', 'PATIENT', 'MANUFACTURER'] } });
    
    console.log('\n=== USER IDs ===\n');
    users.forEach(u => {
      const shortId = u._id.toString().substring(0, 10);
      console.log(`ID: ${shortId}... | Role: ${u.role.padEnd(12)} | Email: ${u.email.padEnd(25)} | Org: ${u.organizationName}`);
    });

    // Also check the transfer history
    console.log('\n=== CHECKING TRANSFERS ===\n');
    const drugSchema = new mongoose.Schema({}, { strict: false });
    const Drug = mongoose.model('Drug', drugSchema, 'drugs');

    const drugs = await Drug.find().select('name batchNumber transferHistory');
    
    drugs.forEach(drug => {
      console.log(`\n📦 ${drug.name} (${drug.batchNumber})`);
      if (drug.transferHistory && drug.transferHistory.length > 0) {
        drug.transferHistory.forEach((t, idx) => {
          const fromShort = t.from ? t.from.substring(0, 10) : 'N/A';
          const toShort = t.to ? t.to.substring(0, 10) : 'N/A';
          console.log(`  Transfer #${idx + 1}: ${fromShort}... → ${toShort}... | ${t.location}`);
        });
      }
    });

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkUserIds();
