// User schema and model
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema(
  {
    // User identification
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 50,
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false, // Don't return password by default
    },

    // User profile
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
    },

    organizationName: {
      type: String,
      required: [true, 'Organization name is required'],
    },

    location: {
      type: String,
      required: false,
    },

    // Role-based access control
    role: {
      type: String,
      enum: ['SUPPLIER', 'MANUFACTURER', 'DISTRIBUTOR', 'PHARMACY', 'REGULATOR', 'PATIENT'],
      default: 'PATIENT',
      required: true,
    },

    // Blockchain details
    walletAddress: {
      type: String,
      required: false,
      // Note: Removed unique constraint to avoid null duplicate key errors
      // Wallet address uniqueness is validated at application level
      sparse: true,
    },

    isBlockchainVerified: {
      type: Boolean,
      default: false,
    },

    // Account status
    isActive: {
      type: Boolean,
      default: true,
    },

    lastLogin: {
      type: Date,
      default: null,
    },

    // Metadata
    createdAt: {
      type: Date,
      default: Date.now,
    },

    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Get user without password
UserSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', UserSchema);
