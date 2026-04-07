/**
 * Enhanced User Model
 * Includes blockchain wallet information and METMAK token tracking
 */

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Invalid email format'],
      trim: true
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false // Don't return password by default
    },

    role: {
      type: String,
      enum: ['MANUFACTURER', 'DISTRIBUTOR', 'PHARMACY', 'REGULATOR', 'PATIENT', 'ADMIN'],
      default: 'PATIENT'
    },

    // Blockchain wallet information
    wallet: {
      // Primary wallet address (auto-generated on registration)
      primaryAddress: {
        type: String,
        unique: true,
        sparse: true,
        match: [/^0x[a-fA-F0-9]{40}$/, 'Invalid Ethereum address format']
      },

      // Linked MetaMask or external wallet
      linkedAddress: {
        type: String,
        sparse: true,
        match: [/^0x[a-fA-F0-9]{40}$/, 'Invalid Ethereum address format']
      },

      // Encrypted mnemonic (stored securely in production)
      mnemonicHash: String,

      // Initial ₹100 METMAK initialization status
      initialBalanceInitialized: {
        type: Boolean,
        default: false
      },

      // Timestamp of initialization
      initializedAt: Date,

      // Current METMAK balance (cached, updated periodically)
      currentBalance: {
        type: Number,
        default: 0
      },

      // Last balance update timestamp
      lastBalanceUpdate: Date,

      // Wallet status
      status: {
        type: String,
        enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'BLACKLISTED'],
        default: 'ACTIVE'
      },

      // Whether wallet is blocked from transactions
      isBlacklisted: {
        type: Boolean,
        default: false
      },

      // Reason for blacklist if applicable
      blacklistReason: String,

      // Blacklist timestamp
      blacklistedAt: Date
    },

    // Transaction history tracking
    transactions: {
      // Total number of transactions
      totalTransactions: {
        type: Number,
        default: 0
      },

      // Total volume transferred (in METMAK)
      totalVolume: {
        type: Number,
        default: 0
      },

      // Last transaction timestamp
      lastTransaction: Date,

      // Average transaction value
      averageTransactionValue: {
        type: Number,
        default: 0
      }
    },

    // Account verification
    isEmailVerified: {
      type: Boolean,
      default: false
    },

    emailVerificationToken: String,
    emailVerificationExpiry: Date,

    // Account security
    failedLoginAttempts: {
      type: Number,
      default: 0
    },

    lastFailedLogin: Date,
    accountLockedUntil: Date,

    // Two-factor authentication
    twoFactorEnabled: {
      type: Boolean,
      default: false
    },

    twoFactorSecret: String,

    // Last login information
    lastLogin: Date,
    lastLoginIP: String,
    lastLoginUserAgent: String,

    // Activity logs
    activityLog: [
      {
        action: {
          type: String,
          enum: ['CREATED', 'UPDATED', 'LOGIN', 'LOGOUT', 'TRANSFER', 'WALLET_LINKED', 'WALLET_INITIALIZED']
        },
        timestamp: {
          type: Date,
          default: Date.now
        },
        details: mongoose.Schema.Types.Mixed
      }
    ],

    // KYC information (if applicable)
    kyc: {
      verified: {
        type: Boolean,
        default: false
      },

      verifiedAt: Date,

      documents: [
        {
          type: String,
          url: String,
          verifiedAt: Date
        }
      ]
    },

    // Preferences
    preferences: {
      emailNotifications: {
        type: Boolean,
        default: true
      },

      transactionAlerts: {
        type: Boolean,
        default: true
      },

      language: {
        type: String,
        default: 'en'
      }
    },

    // Rate limiting info
    apiKeyUsage: {
      count: {
        type: Number,
        default: 0
      },
      resetAt: Date
    },

    // Account status
    isActive: {
      type: Boolean,
      default: true
    },

    deletedAt: Date // Soft delete timestamp

  },
  {
    timestamps: true,
    collection: 'users'
  }
);

/**
 * Indexes for performance
 */
userSchema.index({ email: 1 });
userSchema.index({ 'wallet.primaryAddress': 1 });
userSchema.index({ 'wallet.linkedAddress': 1 });
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ isActive: 1 });

/**
 * Pre-save middleware
 */
userSchema.pre('save', async function (next) {
  // Hash password if modified
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Instance methods
 */

/**
 * Compare password
 */
userSchema.methods.comparePassword = async function (enteredPassword) {
  const bcrypt = require('bcryptjs');
  return await bcrypt.compare(enteredPassword, this.password);
};

/**
 * Get public profile (no sensitive data)
 */
userSchema.methods.getPublicProfile = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    wallet: {
      primaryAddress: this.wallet.primaryAddress,
      linkedAddress: this.wallet.linkedAddress,
      currentBalance: this.wallet.currentBalance,
      status: this.wallet.status,
      initialBalanceInitialized: this.wallet.initialBalanceInitialized
    },
    isEmailVerified: this.isEmailVerified,
    createdAt: this.createdAt
  };
};

/**
 * Log activity
 */
userSchema.methods.logActivity = function (action, details = {}) {
  this.activityLog.push({
    action,
    timestamp: new Date(),
    details
  });

  // Keep only last 100 activity logs
  if (this.activityLog.length > 100) {
    this.activityLog = this.activityLog.slice(-100);
  }
};

/**
 * Increment transaction count
 */
userSchema.methods.recordTransaction = function (amount) {
  this.transactions.totalTransactions += 1;
  this.transactions.totalVolume += amount;
  this.transactions.lastTransaction = new Date();

  // Update average
  this.transactions.averageTransactionValue = this.transactions.totalVolume / this.transactions.totalTransactions;
};

/**
 * Static methods
 */

/**
 * Find by wallet address
 */
userSchema.statics.findByWalletAddress = function (address) {
  return this.findOne({
    $or: [
      { 'wallet.primaryAddress': address },
      { 'wallet.linkedAddress': address }
    ]
  });
};

/**
 * Find active users
 */
userSchema.statics.findActive = function (filter = {}) {
  return this.find({ ...filter, isActive: true, deletedAt: null });
};

/**
 * Get wallet statistics
 */
userSchema.statics.getWalletStats = async function () {
  return await this.aggregate([
    { $match: { isActive: true, deletedAt: null } },
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        initializedWallets: {
          $sum: { $cond: ['$wallet.initialBalanceInitialized', 1, 0] }
        },
        totalBalance: { $sum: '$wallet.currentBalance' },
        avgBalance: { $avg: '$wallet.currentBalance' }
      }
    }
  ]);
};

/**
 * Virtual for fully qualified name and email
 */
userSchema.virtual('displayName').get(function () {
  return `${this.name} (${this.email})`;
});

/**
 * Enable virtuals in JSON
 */
userSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('User', userSchema);
