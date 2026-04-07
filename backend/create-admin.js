const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/drug-supply-chain';

async function createAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const userSchema = new mongoose.Schema({}, { strict: false });
    const User = mongoose.model('User', userSchema, 'users');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@blockchain.com' });
    if (existingAdmin) {
      console.log('ℹ️ Admin account already exists');
      console.log('Email:', existingAdmin.email);
      console.log('Role:', existingAdmin.role);
      await mongoose.disconnect();
      return;
    }

    // Hash the password
    const hashedPassword = await bcryptjs.hash('admin123', 10);

    // Create admin user
    const admin = {
      username: 'admin123',
      email: 'admin@blockchain.com',
      password: hashedPassword,
      fullName: 'System Administrator',
      organizationName: 'Blockchain Lab',
      role: 'REGULATOR',
      walletAddress: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await User.insertOne(admin);
    console.log('✅ Admin account created successfully');
    console.log('Email: admin@blockchain.com');
    console.log('Password: admin123');
    console.log('Role: REGULATOR');
    console.log('Organization: Blockchain Lab');

    await mongoose.disconnect();
  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
    process.exit(1);
  }
}

createAdmin();
