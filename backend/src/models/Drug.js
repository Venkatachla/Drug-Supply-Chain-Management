// Drug schema and model
const mongoose = require('mongoose');

const DrugSchema = new mongoose.Schema(
  {
    // Drug identification
    drugId: {
      type: Number,
      required: [true, 'Drug ID is required'],
      unique: true,
    },

    name: {
      type: String,
      required: [true, 'Drug name is required'],
    },

    batchNumber: {
      type: String,
      required: [true, 'Batch number is required'],
      unique: true,
    },

    // Manufacturer details
    manufacturerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    manufacturerAddress: {
      type: String,
      required: true,
    },

    // Drug specifications
    composition: {
      type: String,
      required: false,
    },

    strength: {
      type: String,
      required: false,
    },

    packageSize: {
      type: String,
      required: false,
    },

    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
    },

    // Dates
    manufacturingDate: {
      type: Date,
      required: [true, 'Manufacturing date is required'],
    },

    expiryDate: {
      type: Date,
      required: [true, 'Expiry date is required'],
    },

    // Status tracking
    status: {
      type: String,
      enum: ['CREATED', 'TRANSFERRED', 'IN_TRANSIT', 'RECEIVED', 'DISPENSED'],
      default: 'CREATED',
    },

    currentOwner: {
      type: String,
      required: true,
    },

    currentOwnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },

    // IPFS and blockchain
    ipfsHash: {
      type: String,
      required: false,
    },

    transactionHash: {
      type: String,
      required: false,
    },

    // Blockchain status
    isRecalled: {
      type: Boolean,
      default: false,
    },

    recallReason: {
      type: String,
      required: false,
    },

    // QR Code
    qrCode: {
      type: String,
      required: false,
    },

    // Transfer history (stored locally for faster queries)
    transferHistory: [
      {
        from: {
          type: String,
          required: true,
        },
        to: {
          type: String,
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
        location: String,
        notes: String,
        status: String,
      },
    ],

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

// Index for faster queries - Remove duplicate index, use schema index instead
DrugSchema.index({ batchNumber: 1, unique: true });
DrugSchema.index({ manufacturerId: 1 });
DrugSchema.index({ expiryDate: 1 });
DrugSchema.index({ isRecalled: 1 });

module.exports = mongoose.model('Drug', DrugSchema);
