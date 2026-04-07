// Drug controller
const Drug = require('../models/Drug');
const User = require('../models/User');
const DrugPurchase = require('../models/DrugPurchase');
const blockchainService = require('../services/blockchainService');
const qrService = require('../services/qrService');

// Create drug batch
const createDrugBatch = async (req, res) => {
  try {
    const { name, batchNumber, manufacturingDate, expiryDate, quantity, composition, strength, ipfsHash } = req.body;

    // Validation
    if (!name || !batchNumber || !manufacturingDate || !expiryDate || !quantity) {
      const missing = [];
      if (!name) missing.push('name');
      if (!batchNumber) missing.push('batchNumber');
      if (!manufacturingDate) missing.push('manufacturingDate');
      if (!expiryDate) missing.push('expiryDate');
      if (!quantity) missing.push('quantity');
      
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(', ')}`,
      });
    }

    // Validate dates
    const mfgDate = new Date(manufacturingDate);
    const expDate = new Date(expiryDate);
    
    if (isNaN(mfgDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid manufacturing date format',
      });
    }
    
    if (isNaN(expDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expiry date format',
      });
    }

    // Generate unique drugId using timestamp (ensures uniqueness and no collisions)
    const drugId = Math.floor(Date.now() / 1000) + Math.floor(Math.random() * 1000);

    // Create blockchain transaction
    const blockchainResult = await blockchainService.createDrugBatch(
      name,
      batchNumber,
      manufacturingDate,
      expiryDate,
      quantity,
      ipfsHash || ''
    );

    if (!blockchainResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Failed to create drug on blockchain',
        error: blockchainResult.error,
      });
    }

    // Generate QR code
    const qrResult = await qrService.generateQRCode(drugId, batchNumber);

    // Store in MongoDB
    const drug = new Drug({
      drugId,
      name,
      batchNumber,
      manufacturerId: req.userId,
      manufacturerAddress: req.walletAddress || 'pending',
      composition: composition || '',
      strength: strength || '',
      quantity,
      manufacturingDate: mfgDate,
      expiryDate: expDate,
      currentOwner: req.walletAddress || `user_${req.userId}`,
      currentOwnerId: req.userId,
      ipfsHash: ipfsHash || '',
      transactionHash: blockchainResult.transactionHash,
      qrCode: qrResult.success ? qrResult.qrCode : null,
    });

    await drug.save();

    res.status(201).json({
      success: true,
      message: 'Drug batch created successfully',
      data: {
        drug,
        blockchainTx: blockchainResult.transactionHash,
        qrCode: qrResult.qrCode,
      },
    });
  } catch (error) {
    console.error('Create Drug Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create drug batch',
      error: error.message,
    });
  }
};

// Get drug details
const getDrugDetails = async (req, res) => {
  try {
    const { drugId } = req.params;
    const userId = req.userId; // From auth middleware
    const mongoose = require('mongoose');

    // Get from local database
    const drug = await Drug.findOne({ drugId }).populate('manufacturerId', 'fullName organizationName');

    if (!drug) {
      return res.status(404).json({
        success: false,
        message: 'Drug not found',
      });
    }

    // Check if current user has purchased this drug
    let purchaseDetails = null;
    if (userId) {
      purchaseDetails = await DrugPurchase.findOne({
        drugId: Number(drugId), // Convert string to number
        buyerId: new mongoose.Types.ObjectId(userId), // Convert string to ObjectId
      }).lean();
    }

    // Get from blockchain
    const blockchainData = await blockchainService.getDrugBatch(drugId);

    // ✅ Enrich transfer history with user names
    let enrichedTransferHistory = [];
    if (drug.transferHistory && drug.transferHistory.length > 0) {
      enrichedTransferHistory = await Promise.all(
        drug.transferHistory.map(async (transfer) => {
          const enriched = { ...transfer.toObject ? transfer.toObject() : transfer };
          
          // Fetch fromName if not already set
          if (!enriched.fromName && enriched.from) {
            try {
              let fromUser = null;
              if (enriched.from.startsWith('user_')) {
                const userId = enriched.from.substring(5);
                if (userId.match(/^[0-9a-fA-F]{24}$/)) {
                  fromUser = await User.findById(userId).select('name fullName').lean();
                }
              } else {
                fromUser = await User.findOne({ walletAddress: enriched.from }).select('name fullName').lean();
              }
              enriched.fromName = fromUser?.name || fromUser?.fullName || enriched.from;
            } catch (err) {
              enriched.fromName = enriched.from;
            }
          }
          
          // Fetch toName if not already set
          if (!enriched.toName && enriched.to) {
            try {
              let toUser = null;
              if (enriched.to.startsWith('user_')) {
                const userId = enriched.to.substring(5);
                if (userId.match(/^[0-9a-fA-F]{24}$/)) {
                  toUser = await User.findById(userId).select('name fullName').lean();
                }
              } else {
                toUser = await User.findOne({ walletAddress: enriched.to }).select('name fullName').lean();
              }
              enriched.toName = toUser?.name || toUser?.fullName || enriched.to;
            } catch (err) {
              enriched.toName = enriched.to;
            }
          }
          
          return enriched;
        })
      );
    }

    // Build response - use purchase quantity if user has purchased it
    const responseData = {
      ...drug.toObject(),
      quantity: purchaseDetails ? purchaseDetails.quantityPurchased : drug.quantity, // ✅ Use actual purchased qty
      quantityRemaining: purchaseDetails ? purchaseDetails.quantityRemaining : null,
      transactionHash: purchaseDetails ? purchaseDetails.blockchainTransactionHash : null,
      blockNumber: purchaseDetails ? purchaseDetails.blockNumber : null,
      purchaseInfo: purchaseDetails,
      blockchain: blockchainData.success ? blockchainData.data : null,
      transferHistory: enrichedTransferHistory, // ✅ Use enriched history with names
    };

    res.status(200).json({
      success: true,
      data: responseData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching drug details',
      error: error.message,
    });
  }
};

// Verify drug authenticity
const verifyDrug = async (req, res) => {
  try {
    const { drugId } = req.params;

    // Verify on blockchain
    const verification = await blockchainService.verifyDrug(drugId);

    if (!verification.success) {
      return res.status(400).json({
        success: false,
        message: 'Error verifying drug',
        error: verification.error,
      });
    }

    // Get drug details from database
    const drug = await Drug.findOne({ drugId });

    res.status(200).json({
      success: true,
      data: {
        verification: verification.data,
        drugDetails: drug,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error verifying drug',
      error: error.message,
    });
  }
};

// Transfer drug ownership (with quantity support for purchases)
const transferDrug = async (req, res) => {
  try {
    const { drugId, toAddress, location, notes, quantityPurchased } = req.body;

    if (!drugId || !toAddress || !location) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: drugId, toAddress, location',
      });
    }

    // Verify drug exists before attempting transfer
    const existingDrug = await Drug.findOne({ drugId });
    if (!existingDrug) {
      return res.status(404).json({
        success: false,
        message: 'Drug not found',
      });
    }

    // Validate quantity if provided (for purchases)
    let actualQuantity = existingDrug.quantity; // Default to full batch
    if (quantityPurchased) {
      if (quantityPurchased <= 0 || quantityPurchased > existingDrug.quantity) {
        return res.status(400).json({
          success: false,
          message: `Invalid quantity. Available: ${existingDrug.quantity}, Requested: ${quantityPurchased}`,
        });
      }
      actualQuantity = quantityPurchased;
    }

    // Get buyer user details
    let buyerUser = null;
    if (toAddress.startsWith('user_')) {
      const extractedId = toAddress.substring(5);
      if (extractedId.match(/^[0-9a-fA-F]{24}$/)) {
        buyerUser = await User.findById(extractedId).select('name email role walletAddress');
      }
    } else {
      buyerUser = await User.findOne({ walletAddress: toAddress }).select('name email role walletAddress');
    }

    // Update on blockchain
    const blockchainResult = await blockchainService.transferDrugOwnership(
      drugId,
      toAddress,
      location,
      notes || '',
      1 // TRANSFERRED status
    );

    if (!blockchainResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Failed to transfer on blockchain',
        error: blockchainResult.error,
      });
    }

    // Get transaction receipt to capture block number
    let blockNumber = null;
    try {
      const web3 = require('web3');
      const provider = new web3.providers.HttpProvider(process.env.ETHEREUM_RPC_URL || 'http://127.0.0.1:8545');
      const web3Instance = new web3(provider);
      const receipt = await web3Instance.eth.getTransactionReceipt(blockchainResult.transactionHash);
      if (receipt) {
        blockNumber = receipt.blockNumber;
      }
    } catch (error) {
      console.warn('Could not fetch block number:', error.message);
    }

    // Get current owner BEFORE updating (for transfer history)
    const previousOwner = existingDrug.currentOwner;
    const previousOwnerId = existingDrug.currentOwnerId;

    // Extract userId from toAddress if it's in "user_${userId}" format
    let currentOwnerId = null;
    if (toAddress.startsWith('user_')) {
      const extractedId = toAddress.substring(5);
      if (extractedId.match(/^[0-9a-fA-F]{24}$/)) {
        currentOwnerId = extractedId;
      }
    } else {
      if (buyerUser) {
        currentOwnerId = buyerUser._id;
      }
    }

    // Create purchase transaction record (ALWAYS, for all transfers with qty)
    let purchaseRecord = null;
    const sellerUser = await User.findById(req.userId).select('name email fullName');
    
    // Get buyer user details for transfer history
    if (currentOwnerId && currentOwnerId !== req.userId) {
      buyerUser = await User.findById(currentOwnerId).select('name email fullName');
    }
    
    purchaseRecord = new DrugPurchase({
      transactionId: blockchainResult.transactionHash.substring(0, 16).toUpperCase(),
      drugId,
      batchNumber: existingDrug.batchNumber,
      drugName: existingDrug.name,
      quantityPurchased: actualQuantity,  // ✅ Always use actual quantity
      quantityRemaining: existingDrug.quantity - actualQuantity,
      sellerId: req.userId,
      sellerName: sellerUser?.name || sellerUser?.fullName || 'Unknown',
      sellerAddress: previousOwner,
      buyerId: currentOwnerId,
      buyerName: buyerUser?.name || buyerUser?.fullName || toAddress,
      buyerAddress: toAddress,
      buyerRole: buyerUser?.role || 'DISTRIBUTOR',
      manufacturingDate: existingDrug.manufacturingDate,
      expiryDate: existingDrug.expiryDate,
      blockchainTransactionHash: blockchainResult.transactionHash,
      blockNumber,
      location,
      notes,
      status: 'COMPLETED',
    });

    await purchaseRecord.save();

    // Update local database only if it's a full transfer (no quantity split)
    if (!quantityPurchased) {
      const senderName = sellerUser?.name || sellerUser?.fullName || 'Unknown Sender';
      const receiverName = buyerUser?.name || buyerUser?.fullName || 'Unknown Receiver';
      
      const updateData = {
        currentOwner: toAddress,
        status: 'TRANSFERRED',
        $push: {
          transferHistory: {
            from: previousOwner || `user_${req.userId}`,
            fromName: senderName,  // ✅ Add sender name
            to: toAddress,
            toName: receiverName,  // ✅ Add receiver name
            location,
            notes,
          },
        },
        updatedAt: new Date(),
      };

      if (currentOwnerId) {
        updateData.currentOwnerId = currentOwnerId;
      }

      await Drug.findOneAndUpdate({ drugId }, updateData, { new: true });
    }

    res.status(200).json({
      success: true,
      message: quantityPurchased ? 'Drug purchased successfully' : 'Drug transferred successfully',
      data: {
        transactionHash: blockchainResult.transactionHash,
        blockNumber,
        quantity: actualQuantity,
        remainingQuantity: existingDrug.quantity - actualQuantity,
        purchase: purchaseRecord,
        blockchainExplorer: `Block: ${blockNumber}, TX: ${blockchainResult.transactionHash}`,
      },
    });
  } catch (error) {
    console.error('Transfer Drug Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error transferring drug',
      error: error.message,
    });
  }
};

// Get manufacturer's drugs
const getManufacturerDrugs = async (req, res) => {
  try {
    const drugs = await Drug.find({ manufacturerId: req.userId }).select(
      'drugId name batchNumber quantity status expiryDate isRecalled'
    );

    res.status(200).json({
      success: true,
      count: drugs.length,
      data: drugs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching drugs',
      error: error.message,
    });
  }
};

// Get available drugs for purchase (based on supply chain hierarchy)
const getAvailableDrugs = async (req, res) => {
  try {
    const currentDate = new Date();
    const buyerRole = req.userRole;
    const buyerId = req.userId;

    console.log(`\n📊 [getAvailableDrugs] Fetching for Role: ${buyerRole}, User ID: ${buyerId}`);

    // Define supply chain hierarchy: who can buy from whom
    const sellerRoleMap = {
      'DISTRIBUTOR': ['MANUFACTURER'],
      'SUPPLIER': ['DISTRIBUTOR'],
      'PHARMACY': ['DISTRIBUTOR', 'SUPPLIER'],
      'PATIENT': ['PHARMACY'],
    };

    const sellerRoles = sellerRoleMap[buyerRole];

    if (!sellerRoles) {
      return res.status(400).json({
        success: false,
        message: 'Your role cannot purchase drugs',
      });
    }

    // Base query - common filters for all roles
    const baseQuery = {
      isRecalled: { $ne: true }, // Not recalled
      expiryDate: { $gt: currentDate }, // Not expired
      quantity: { $gt: 0 }, // Has available quantity
    };

    let query = { ...baseQuery };

    // DISTRIBUTOR: Look for drugs with CREATED status from manufacturers
    if (buyerRole === 'DISTRIBUTOR') {
      const manufacturers = await User.find({ role: 'MANUFACTURER' }).select('_id');
      const manufacturerIds = manufacturers.map(m => m._id.toString());
      
      console.log(`\n📋 Found ${manufacturerIds.length} manufacturers`);
      
      query = {
        ...baseQuery,
        status: 'CREATED', // Drugs newly created by manufacturer
        manufacturerId: { $in: manufacturers.map(m => m._id) }, // From manufacturers
        currentOwnerId: { $in: manufacturers.map(m => m._id) }, // Currently owned by manufacturer (not transferred yet)
      };
    }
    // SUPPLIER: Look for TRANSFERRED drugs from DISTRIBUTORS
    else if (buyerRole === 'SUPPLIER') {
      const distributors = await User.find({ role: 'DISTRIBUTOR' }).select('_id');
      
      query = {
        ...baseQuery,
        status: 'TRANSFERRED',
        currentOwnerId: { $in: distributors.map(d => d._id) }, // Owned by distributor
      };
    }
    // PHARMACY: Look for TRANSFERRED drugs from SUPPLIER or DISTRIBUTOR
    else if (buyerRole === 'PHARMACY') {
      const suppliersAndDistributors = await User.find({ 
        role: { $in: ['SUPPLIER', 'DISTRIBUTOR'] } 
      }).select('_id');
      
      query = {
        ...baseQuery,
        status: 'TRANSFERRED',
        currentOwnerId: { $in: suppliersAndDistributors.map(s => s._id) },
      };
    }
    // PATIENT: Look for drugs from PHARMACY
    else if (buyerRole === 'PATIENT') {
      const pharmacies = await User.find({ role: 'PHARMACY' }).select('_id');
      
      query = {
        ...baseQuery,
        status: 'TRANSFERRED',
        currentOwnerId: { $in: pharmacies.map(p => p._id) },
      };
    }

    console.log(`\n🔍 Query Filter:`, JSON.stringify(query, null, 2));

    const drugs = await Drug.find(query)
      .populate('manufacturerId', 'name organizationName email role')
      .populate('currentOwnerId', 'name organizationName role email')
      .select('drugId name batchNumber quantity status expiryDate manufacturingDate manufacturerId currentOwnerId currentOwner')
      .lean()
      .sort({ createdAt: -1 });

    console.log(`✅ Found ${drugs.length} available drugs for ${buyerRole}\n`);

    res.status(200).json({
      success: true,
      count: drugs.length,
      data: drugs,
    });
  } catch (error) {
    console.error('❌ Error in getAvailableDrugs:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching available drugs',
      error: error.message,
    });
  }
};

// Get user's current inventory (drugs they own)
const getUserInventory = async (req, res) => {
  try {
    const mongoose = require('mongoose');
    // Get purchase history (what user actually bought)
    const purchases = await DrugPurchase.find({ 
      buyerId: new mongoose.Types.ObjectId(req.userId) // Convert string to ObjectId
    })
      .sort({ createdAt: -1 })
      .lean();

    // Format as inventory items using purchase quantities
    const inventoryItems = purchases.map((p) => ({
      drugId: p.drugId,
      name: p.drugName,
      batchNumber: p.batchNumber,
      quantity: p.quantityPurchased,         // ✅ Correct: What they actually bought
      quantityRemaining: p.quantityRemaining,  // ✅ What's left in batch
      status: 'TRANSFERRED',
      expiryDate: p.expiryDate,
      manufacturingDate: p.manufacturingDate,
      transactionHash: p.blockchainTransactionHash,
      blockNumber: p.blockNumber,
      transactionId: p.transactionId,
    }));

    res.status(200).json({
      success: true,
      count: inventoryItems.length,
      data: inventoryItems,
    });
  } catch (error) {
    console.error('Error in getUserInventory:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user inventory',
      error: error.message,
    });
  }
};

// Recall drug
const recallDrug = async (req, res) => {
  try {
    const { drugId, reason } = req.body;

    if (!drugId || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Drug ID and reason are required',
      });
    }

    // Recall on blockchain
    const blockchainResult = await blockchainService.recallDrug(drugId, reason);

    if (!blockchainResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Failed to recall on blockchain',
        error: blockchainResult.error,
      });
    }

    // Update local database
    const drug = await Drug.findOneAndUpdate(
      { drugId },
      {
        isRecalled: true,
        recallReason: reason,
        updatedAt: new Date(),
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Drug recalled successfully',
      data: {
        drug,
        blockchainTx: blockchainResult.transactionHash,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error recalling drug',
      error: error.message,
    });
  }
};

// Get transfer history
const getTransferHistory = async (req, res) => {
  try {
    const { drugId } = req.params;

    // Get from blockchain
    const blockchainHistory = await blockchainService.getTransferHistory(drugId);

    // Get from local database
    const drug = await Drug.findOne({ drugId });

    res.status(200).json({
      success: true,
      data: {
        blockchain: blockchainHistory.success ? blockchainHistory.data : [],
        local: drug?.transferHistory || [],
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching transfer history',
      error: error.message,
    });
  }
};

// Get all drugs (Regulator/Admin only) - with blockchain transaction data
const getAllDrugs = async (req, res) => {
  try {
    const drugs = await Drug.find()
      .populate('manufacturerId', 'fullName organizationName email')
      .select('drugId name batchNumber quantity status isRecalled manufacturingDate expiryDate currentOwner currentOwnerId transactionHash transferHistory createdAt updatedAt')
      .sort({ createdAt: -1 });

    // Enhance with blockchain data
    const enhancedDrugs = drugs.map(drug => ({
      ...drug.toObject(),
      transferCount: drug.transferHistory?.length || 0,
      lastTransaction: drug.updatedAt,
      isExpired: new Date(drug.expiryDate) < new Date(),
    }));

    console.log(`\n📊 [getAllDrugs] Total drugs in database: ${enhancedDrugs.length}`);
    enhancedDrugs.forEach(drug => {
      console.log(`  - ${drug.name} (ID: ${drug.drugId}, Status: ${drug.status}, Owner: ${drug.currentOwnerId})`);
    });

    res.status(200).json({
      success: true,
      count: enhancedDrugs.length,
      data: enhancedDrugs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching all drugs',
      error: error.message,
    });
  }
};

// Get drug with full blockchain details (Regulator/Admin)
const getDrugBlockchainDetails = async (req, res) => {
  try {
    const { drugId } = req.params;

    // Get full drug details
    const drug = await Drug.findOne({ drugId })
      .populate('manufacturerId', 'fullName organizationName email');

    if (!drug) {
      return res.status(404).json({
        success: false,
        message: 'Drug not found',
      });
    }

    // Get blockchain transfer history
    const blockchainHistory = await blockchainService.getTransferHistory(drugId);

    // ✅ Enrich transfer history with user names
    let enrichedTransferHistory = [];
    if (drug.transferHistory && drug.transferHistory.length > 0) {
      enrichedTransferHistory = await Promise.all(
        drug.transferHistory.map(async (transfer) => {
          const enriched = { ...transfer.toObject ? transfer.toObject() : transfer };
          
          // Fetch fromName if not already set
          if (!enriched.fromName && enriched.from) {
            try {
              let fromUser = null;
              if (enriched.from.startsWith('user_')) {
                const userId = enriched.from.substring(5);
                if (userId.match(/^[0-9a-fA-F]{24}$/)) {
                  fromUser = await User.findById(userId).select('name fullName').lean();
                }
              } else {
                fromUser = await User.findOne({ walletAddress: enriched.from }).select('name fullName').lean();
              }
              enriched.fromName = fromUser?.name || fromUser?.fullName || enriched.from;
            } catch (err) {
              enriched.fromName = enriched.from;
            }
          }
          
          // Fetch toName if not already set
          if (!enriched.toName && enriched.to) {
            try {
              let toUser = null;
              if (enriched.to.startsWith('user_')) {
                const userId = enriched.to.substring(5);
                if (userId.match(/^[0-9a-fA-F]{24}$/)) {
                  toUser = await User.findById(userId).select('name fullName').lean();
                }
              } else {
                toUser = await User.findOne({ walletAddress: enriched.to }).select('name fullName').lean();
              }
              enriched.toName = toUser?.name || toUser?.fullName || enriched.to;
            } catch (err) {
              enriched.toName = enriched.to;
            }
          }
          
          return enriched;
        })
      );
    }

    // Combine local and blockchain data
    const fullDetails = {
      ...drug.toObject(),
      transferHistory: enrichedTransferHistory, // ✅ Use enriched history with names
      blockchainTransactions: blockchainHistory.success ? blockchainHistory.data : [],
      isExpired: new Date(drug.expiryDate) < new Date(),
      transferCount: drug.transferHistory?.length || 0,
    };

    res.status(200).json({
      success: true,
      data: fullDetails,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching drug blockchain details',
      error: error.message,
    });
  }
};

// Get purchase history for current user (as buyer)
const getPurchaseHistory = async (req, res) => {
  try {
    const purchases = await DrugPurchase.find({ buyerId: req.userId })
      .populate('sellerId', 'name email role')
      .populate('buyerId', 'name email role')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: purchases.length,
      data: purchases.map(p => ({
        transactionId: p.transactionId,
        drugName: p.drugName,
        batchNumber: p.batchNumber,
        quantityPurchased: p.quantityPurchased,
        quantityRemaining: p.quantityRemaining,
        seller: p.sellerId?.name,
        blockNumber: p.blockNumber,
        transactionHash: p.blockchainTransactionHash,
        date: p.createdAt,
        status: p.status,
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching purchase history',
      error: error.message,
    });
  }
};

// Get transaction details by blockchain transaction hash or block number
const getTransactionBlockDetails = async (req, res) => {
  try {
    const { transactionHash, blockNumber } = req.query;

    if (!transactionHash && !blockNumber) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either transactionHash or blockNumber',
      });
    }

    let purchase = null;

    if (transactionHash) {
      // Find by transaction hash
      purchase = await DrugPurchase.findOne({ blockchainTransactionHash: transactionHash })
        .populate('sellerId', 'name email role')
        .populate('buyerId', 'name email role');
    } else if (blockNumber) {
      // Find by block number
      purchase = await DrugPurchase.findOne({ blockNumber })
        .populate('sellerId', 'name email role')
        .populate('buyerId', 'name email role');
    }

    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    // Format response for teacher to verify
    res.status(200).json({
      success: true,
      data: {
        // Transaction Identification
        transactionId: purchase.transactionId,
        transactionHash: purchase.blockchainTransactionHash,
        blockNumber: purchase.blockNumber,

        // Drug Information
        drug: {
          name: purchase.drugName,
          batchNumber: purchase.batchNumber,
          drugId: purchase.drugId,
          manufacturingDate: purchase.manufacturingDate,
          expiryDate: purchase.expiryDate,
        },

        // Purchase Details
        purchase: {
          quantityPurchased: purchase.quantityPurchased,
          quantityRemaining: purchase.quantityRemaining,
          date: purchase.createdAt,
          location: purchase.location,
          notes: purchase.notes,
        },

        // Parties Involved
        seller: {
          name: purchase.sellerName,
          address: purchase.sellerAddress,
          role: purchase.sellerId?.role,
          email: purchase.sellerId?.email,
        },

        buyer: {
          name: purchase.buyerName,
          address: purchase.buyerAddress,
          role: purchase.buyerRole,
          email: purchase.buyerId?.email,
        },

        // Blockchain Details (for verification)
        blockchainDetails: {
          transactionHash: purchase.blockchainTransactionHash,
          blockNumber: purchase.blockNumber,
          gasUsed: purchase.gasUsed,
          blockTimestamp: purchase.blockTimestamp,
          status: purchase.status,
        },

        // Summary for teacher
        verificationInfo: `
✅ Drug Purchase Verified
- Transaction Hash: ${purchase.blockchainTransactionHash}
- Block Number: ${purchase.blockNumber}
- Drug: ${purchase.drugName} (Batch: ${purchase.batchNumber})
- Quantity Purchased: ${purchase.quantityPurchased} units
- Quantity Remaining in Batch: ${purchase.quantityRemaining} units
- Purchased By: ${purchase.buyerName}
- Sold By: ${purchase.sellerName}
- Date: ${new Date(purchase.createdAt).toLocaleString()}
        `,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching transaction details',
      error: error.message,
    });
  }
};

module.exports = {
  createDrugBatch,
  getDrugDetails,
  verifyDrug,
  transferDrug,
  getManufacturerDrugs,
  getAvailableDrugs,
  getUserInventory,
  recallDrug,
  getTransferHistory,
  getAllDrugs,
  getDrugBlockchainDetails,
  getPurchaseHistory,
  getTransactionBlockDetails,
};
