// Blockchain service for smart contract interaction
const { getContractInstance, provider, signer } = require('../config/blockchain');

// Create drug batch on blockchain
const createDrugBatch = async (name, batchNumber, manufacturingDate, expiryDate, quantity, ipfsHash) => {
  try {
    const contract = getContractInstance();
    if (!contract) {
      console.warn('⚠️  Blockchain not available. Drug will be saved locally without blockchain record.');
      return {
        success: true, // Return success even if blockchain fails
        transactionHash: 'pending_blockchain',
        blockNumber: 0,
        message: 'Drug batch saved locally. Blockchain integration optional.',
        blockchainStatus: 'offline',
      };
    }

    // Convert dates to unix timestamps
    const expTimestamp = Math.floor(new Date(expiryDate).getTime() / 1000);

    const tx = await contract.createDrugBatch(
      name,
      batchNumber,
      expTimestamp,
      quantity,
      ipfsHash
    );

    const receipt = await tx.wait();

    return {
      success: true,
      transactionHash: tx.hash,
      blockNumber: receipt.blockNumber,
      message: 'Drug batch created successfully',
      blockchainStatus: 'online',
    };
  } catch (error) {
    console.error('❌ Blockchain Error:', error.message);
    console.warn('⚠️  Continuing without blockchain. Drug saved locally.');
    return {
      success: true, // Allow local save even if blockchain fails
      transactionHash: 'error_' + Date.now(),
      error: error.message,
      blockchainStatus: 'error',
    };
  }
};

// Transfer drug ownership
const transferDrugOwnership = async (drugId, toAddress, location, notes, status) => {
  try {
    const contract = getContractInstance();
    if (!contract) {
      console.warn('⚠️  Blockchain not available. Drug will be transferred locally without blockchain record.');
      return {
        success: true, // Allow local transfer even if blockchain is offline
        transactionHash: 'pending_blockchain',
        blockNumber: 0,
        message: 'Drug transferred locally. Blockchain integration optional.',
        blockchainStatus: 'offline',
      };
    }

    // Smart contract only takes batchNumber and newOwner
    const tx = await contract.transferDrugOwnership(
      drugId,
      toAddress
    );

    const receipt = await tx.wait();

    return {
      success: true,
      transactionHash: tx.hash,
      blockNumber: receipt.blockNumber,
      message: 'Drug ownership transferred successfully',
      blockchainStatus: 'online',
    };
  } catch (error) {
    console.error('❌ Blockchain Error:', error.message);
    console.warn('⚠️  Continuing without blockchain. Drug transferred locally.');
    return {
      success: true, // Allow local transfer even if blockchain fails
      transactionHash: 'error_' + Date.now(),
      error: error.message,
      blockchainStatus: 'error',
    };
  }
};

// Get drug details
const getDrugBatch = async (drugId) => {
  try {
    const contract = getContractInstance();
    if (!contract) {
      throw new Error('Contract instance not available');
    }

    const batch = await contract.getDrugBatch(drugId);

    return {
      success: true,
      data: {
        drugId: batch.drugId.toNumber(),
        name: batch.name,
        batchNumber: batch.batchNumber,
        manufacturer: batch.manufacturer,
        manufacturingDate: new Date(batch.manufacturingDate.toNumber() * 1000),
        expiryDate: new Date(batch.expiryDate.toNumber() * 1000),
        quantity: batch.quantity.toNumber(),
        currentOwner: batch.currentOwner,
        status: batch.status,
        ipfsHashDocuments: batch.ipfsHashDocuments,
        isRecalled: batch.isRecalled,
      },
    };
  } catch (error) {
    console.error('❌ Blockchain Error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Verify drug authenticity
const verifyDrug = async (drugId) => {
  try {
    const contract = getContractInstance();
    if (!contract) {
      throw new Error('Contract instance not available');
    }

    const verification = await contract.verifyDrug(drugId);

    return {
      success: true,
      data: {
        isAuthentic: verification.isAuthentic,
        isExpired: verification.isExpired,
        isRecalled: verification.isRecalledStatus,
        currentOwner: verification.currentOwner,
        status: verification.status,
      },
    };
  } catch (error) {
    console.error('❌ Blockchain Error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Get transfer history
const getTransferHistory = async (drugId) => {
  try {
    const contract = getContractInstance();
    if (!contract) {
      throw new Error('Contract instance not available');
    }

    const history = await contract.getTransferHistory(drugId);

    return {
      success: true,
      data: history.map(record => ({
        from: record.from,
        to: record.to,
        timestamp: new Date(record.timestamp.toNumber() * 1000),
        location: record.location,
        notes: record.notes,
        status: record.status,
      })),
    };
  } catch (error) {
    console.error('❌ Blockchain Error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Recall drug
const recallDrug = async (drugId, reason) => {
  try {
    const contract = getContractInstance();
    if (!contract) {
      throw new Error('Contract instance not available');
    }

    const tx = await contract.recallDrug(drugId, reason);
    const receipt = await tx.wait();

    return {
      success: true,
      transactionHash: tx.hash,
      blockNumber: receipt.blockNumber,
      message: 'Drug recalled successfully',
    };
  } catch (error) {
    console.error('❌ Blockchain Error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

// Check if drug is recalled
const isDrugRecalled = async (drugId) => {
  try {
    const contract = getContractInstance();
    if (!contract) {
      throw new Error('Contract instance not available');
    }

    const isRecalled = await contract.isDrugRecalled(drugId);

    return {
      success: true,
      isRecalled,
    };
  } catch (error) {
    console.error('❌ Blockchain Error:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

module.exports = {
  createDrugBatch,
  transferDrugOwnership,
  getDrugBatch,
  verifyDrug,
  getTransferHistory,
  recallDrug,
  isDrugRecalled,
};
