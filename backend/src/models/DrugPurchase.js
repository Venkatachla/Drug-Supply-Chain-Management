// Drug Purchase Transaction Model - Tracks individual purchases with quantities
const mongoose = require('mongoose');

const DrugPurchaseSchema = new mongoose.Schema(
  {
    // Transaction identification
    transactionId: {
      type: String,
      unique: true,
      required: true,
    },

    // Drug reference
    drugId: {
      type: Number,
      required: true,
      index: true,
    },

    batchNumber: {
      type: String,
      required: true,
    },

    drugName: {
      type: String,
      required: true,
    },

    // Purchase details
    quantityPurchased: {
      type: Number,
      required: [true, 'Quantity purchased is required'],
      min: [1, 'Quantity must be at least 1'],
    },

    quantityRemaining: {
      type: Number,
      required: true,
    },

    unitPrice: {
      type: Number,
      required: false,
    },

    totalAmount: {
      type: Number,
      required: false,
    },

    // Parties involved
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    sellerName: {
      type: String,
      required: true,
    },

    sellerAddress: {
      type: String,
      required: true,
    },

    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    buyerName: {
      type: String,
      required: true,
    },

    buyerAddress: {
      type: String,
      required: true,
    },

    buyerRole: {
      type: String,
      enum: ['DISTRIBUTOR', 'PHARMACY', 'HOSPITAL', 'CLINIC', 'PATIENT'],
      required: true,
    },

    // Blockchain details
    blockchainTransactionHash: {
      type: String,
      required: true,
      index: true,
    },

    blockNumber: {
      type: Number,
      required: false,
    },

    gasUsed: {
      type: Number,
      required: false,
    },

    blockTimestamp: {
      type: Date,
      required: false,
    },

    // Drug specifications
    manufacturingDate: {
      type: Date,
      required: true,
    },

    expiryDate: {
      type: Date,
      required: true,
    },

    // Additional details
    location: {
      type: String,
      required: false,
    },

    notes: {
      type: String,
      required: false,
    },

    status: {
      type: String,
      enum: ['PENDING', 'COMPLETED', 'FAILED', 'CANCELLED'],
      default: 'COMPLETED',
    },

    // Metadata
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },

    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Indexes for faster queries
DrugPurchaseSchema.index({ buyerId: 1, createdAt: -1 });
DrugPurchaseSchema.index({ sellerId: 1, createdAt: -1 });
DrugPurchaseSchema.index({ blockchainTransactionHash: 1 });
DrugPurchaseSchema.index({ drugId: 1, createdAt: -1 });

module.exports = mongoose.model('DrugPurchase', DrugPurchaseSchema);
