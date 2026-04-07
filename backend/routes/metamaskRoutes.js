/**
 * MetaMask Integration Routes
 * Handles blockchain operations signed by MetaMask users
 */

const express = require('express');
const router = express.Router();
const MetaMaskBlockchainService = require('../src/services/metamaskBlockchainService');
const authMiddleware = require('../src/middleware/authMiddleware');

/**
 * POST /api/metamask/connect
 * Verify user MetaMask wallet connection
 */
router.post('/connect', authMiddleware.authenticate, async (req, res) => {
  try {
    const { walletAddress, chainId } = req.body;

    if (!walletAddress) {
      return res.status(400).json({ error: 'Wallet address required' });
    }

    // Validate wallet format
    const { ethers } = require('ethers');
    if (!ethers.utils.isAddress(walletAddress)) {
      return res.status(400).json({ error: 'Invalid wallet address format' });
    }

    // Create service instance
    const blockchainService = new MetaMaskBlockchainService(walletAddress);
    
    // Get balance to verify connection
    const balanceResult = await blockchainService.getWalletBalance();

    res.json({
      success: true,
      message: 'MetaMask wallet connected',
      walletAddress,
      chainId,
      balance: balanceResult.balance,
      userId: req.user.id, // From auth middleware
    });
  } catch (error) {
    console.error('MetaMask Connect Error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/metamask/wallet-info/:walletAddress
 * Get wallet information
 */
router.get('/wallet-info/:walletAddress', async (req, res) => {
  try {
    const { walletAddress } = req.params;

    const blockchainService = new MetaMaskBlockchainService(walletAddress);
    const balanceResult = await blockchainService.getWalletBalance();

    if (!balanceResult.success) {
      return res.status(400).json(balanceResult);
    }

    res.json({
      success: true,
      walletAddress,
      balance: balanceResult.balance,
      balanceWei: balanceResult.balanceWei,
    });
  } catch (error) {
    console.error('Wallet Info Error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/metamask/prepare-drug-batch
 * Prepare transaction data for MetaMask signing
 */
router.post('/prepare-drug-batch', authMiddleware.authenticate, async (req, res) => {
  try {
    const { walletAddress, name, batchNumber, expiryDate, quantity, ipfsHash } = req.body;

    if (!walletAddress || !name || !batchNumber) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const blockchainService = new MetaMaskBlockchainService(walletAddress);
    const result = await blockchainService.prepareCreateDrugBatchTx(
      name,
      batchNumber,
      expiryDate,
      quantity,
      ipfsHash
    );

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Also estimate gas
    const gasEstimate = await blockchainService.estimateGas(result.txData.to, result.txData.data);

    res.json({
      success: true,
      txData: result.txData,
      gasEstimate: gasEstimate.gasEstimate,
      gasPriceGwei: gasEstimate.gasPriceGwei,
    });
  } catch (error) {
    console.error('Prepare TX Error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/metamask/create-drug-batch
 * Submit signed drug batch creation transaction
 */
router.post('/create-drug-batch', authMiddleware.authenticate, async (req, res) => {
  try {
    const { walletAddress, name, batchNumber, expiryDate, quantity, ipfsHash, signedTxData } =
      req.body;

    if (!walletAddress || !signedTxData) {
      return res.status(400).json({ error: 'Wallet address and signed transaction required' });
    }

    const blockchainService = new MetaMaskBlockchainService(walletAddress);
    const result = await blockchainService.createDrugBatch(
      name,
      batchNumber,
      new Date(),
      expiryDate,
      quantity,
      ipfsHash,
      signedTxData
    );

    res.json(result);
  } catch (error) {
    console.error('Create Drug Batch Error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/metamask/transfer-drug
 * Submit signed drug transfer transaction
 */
router.post('/transfer-drug', authMiddleware.authenticate, async (req, res) => {
  try {
    const { walletAddress, drugId, toAddress, location, notes, status, signedTxData } = req.body;

    if (!walletAddress || !toAddress || !signedTxData) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const blockchainService = new MetaMaskBlockchainService(walletAddress);
    const result = await blockchainService.transferDrugOwnership(
      drugId,
      toAddress,
      location,
      notes,
      status,
      signedTxData
    );

    res.json(result);
  } catch (error) {
    console.error('Transfer Drug Error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/metamask/verify/:batchNumber
 * Verify drug on blockchain (read-only, no signature needed)
 */
router.get('/verify/:batchNumber', async (req, res) => {
  try {
    const { batchNumber } = req.params;
    const walletAddress = req.body?.walletAddress || process.env.DEFAULT_WALLET_ADDRESS;

    const blockchainService = new MetaMaskBlockchainService(walletAddress);
    const result = await blockchainService.verifyDrug(null, batchNumber);

    res.json(result);
  } catch (error) {
    console.error('Verify Error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/metamask/history/:batchNumber
 * Get drug transfer history (read-only)
 */
router.get('/history/:batchNumber', async (req, res) => {
  try {
    const { batchNumber } = req.params;
    const walletAddress = req.body?.walletAddress || process.env.DEFAULT_WALLET_ADDRESS;

    const blockchainService = new MetaMaskBlockchainService(walletAddress);
    const result = await blockchainService.getDrugHistory(batchNumber);

    res.json(result);
  } catch (error) {
    console.error('History Error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/metamask/tx-receipt/:txHash
 * Get transaction receipt status
 */
router.get('/tx-receipt/:txHash', async (req, res) => {
  try {
    const { txHash } = req.params;
    const walletAddress = req.body?.walletAddress || process.env.DEFAULT_WALLET_ADDRESS;

    const blockchainService = new MetaMaskBlockchainService(walletAddress);
    const result = await blockchainService.getTransactionReceipt(txHash);

    res.json(result);
  } catch (error) {
    console.error('Receipt Error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
