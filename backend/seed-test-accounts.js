#!/usr/bin/env node

/**
 * Seed Test Accounts Script
 * Creates test users for all 5 roles in the database
 * 
 * Usage: node seed-test-accounts.js
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

// User Schema
const userSchema = new mongoose.Schema({
  username: String,
  email: { type: String, unique: true, sparse: true },
  password: String,
  fullName: String,
  organizationName: String,
  role: { type: Number, default: 5 }, // 0=SUPPLIER, 1=MANUFACTURER, 2=DISTRIBUTOR, 3=PHARMACY, 4=REGULATOR, 5=PATIENT
  walletAddress: { type: String, unique: true, sparse: true },
  isBlockchainVerified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);

const testAccounts = [
  {
    username: 'manufacturer_test',
    email: 'manufacturer@pharma.com',
    password: 'Manufacturer@123',
    fullName: 'John Manufacturer',
    organizationName: 'PharmaCorp Manufacturing',
    role: 1, // MANUFACTURER
  },
  {
    username: 'distributor_test',
    email: 'distributor@pharma.com',
    password: 'Distributor@123',
    fullName: 'Jane Distributor',
    organizationName: 'MediDistributions Inc',
    role: 2, // DISTRIBUTOR
  },
  {
    username: 'pharmacist_test',
    email: 'pharmacist@pharma.com',
    password: 'Pharmacist@123',
    fullName: 'Bob Pharmacist',
    organizationName: 'HealthCare Pharmacy',
    role: 3, // PHARMACY
  },
  {
    username: 'patient_test',
    email: 'patient@pharma.com',
    password: 'Patient@123',
    fullName: 'Alice Patient',
    organizationName: 'Individual',
    role: 5, // PATIENT
  },
  {
    username: 'admin_test',
    email: 'admin@pharma.com',
    password: 'Admin@123',
    fullName: 'Admin User',
    organizationName: 'Regulatory Authority',
    role: 4, // REGULATOR
  },
];

const roleNames = {
  0: 'SUPPLIER',
  1: 'MANUFACTURER',
  2: 'DISTRIBUTOR',
  3: 'PHARMACY',
  4: 'REGULATOR',
  5: 'PATIENT',
};

async function seedDatabase() {
  try {
    // Connect to MongoDB
    const mongoURL = process.env.MONGO_URL || 'mongodb://localhost:27017/pharmachain';
    await mongoose.connect(mongoURL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing test accounts
    await User.deleteMany({
      email: { $in: testAccounts.map(acc => acc.email) },
    });
    console.log('🗑️  Cleared existing test accounts');

    // Create new accounts
    const createdAccounts = [];
    for (const account of testAccounts) {
      const hashedPassword = await bcrypt.hash(account.password, 10);
      const user = new User({
        ...account,
        password: hashedPassword,
      });
      await user.save();
      createdAccounts.push({
        email: account.email,
        password: account.password,
        role: roleNames[account.role],
      });
      console.log(`✅ Created: ${roleNames[account.role]} (${account.email})`);
    }

    console.log('\n✨ Test Accounts Created Successfully!\n');
    console.log('📋 Test Credentials:\n');
    createdAccounts.forEach((acc, idx) => {
      console.log(`${idx + 1}. ${acc.role}`);
      console.log(`   Email:    ${acc.email}`);
      console.log(`   Password: ${acc.password}`);
      console.log();
    });

    console.log('🚀 Ready to test! Open http://localhost:3000 and login with any of the above credentials.\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
}

seedDatabase();
