/**
 * Blockchain Transaction Routes
 * Endpoints for MetaMask integration, token transfers, and blockchain operations
 */

const express = require('express');
const router = express.Router();
const blockchainService = require('../services/blockchainService.enhanced');
const authMiddleware = require('../middleware/authMiddleware');

// Initialize blockchain service on first use
let initialized = false;

router.use(async (req, res, next) => {
  if (!initialized) {
    try {
      await blockchainService.initialize();
      initialized = true;
      console.log('[BlockchainRoutes] Service initialized');
    } catch (error) {
      console.warn('[BlockchainRoutes] Initialization warning:', error.message);
      // Continue even if initialization fails
    }
  }
  next();
});

// ===== BALANCE ENDPOINTS =====

/**
 * Get token balance
 * GET /api/v1/blockchain/balance/:address
 */
router.get('/balance/:address', async (req, res) => {
  try {
    const { address } = req.params;

    if (!address.startsWith('0x') || address.length !== 42) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Ethereum address format'
      });
    }

    const result = await blockchainService.getBalance(address);

    res.json({
      success: result.success,
      address: address,
      balance: result.balance,
      unit: 'METMAK',
      error: result.error || null
    });
  } catch (error) {
    console.error('[BlockchainRoutes] Balance error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get ETH balance
 * GET /api/v1/blockchain/eth-balance/:address
 */
router.get('/eth-balance/:address', async (req, res) => {
  try {
    const { address } = req.params;

    if (!address.startsWith('0x') || address.length !== 42) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Ethereum address format'
      });
    }

    const result = await blockchainService.getEthBalance(address);

    res.json({
      success: result.success,
      address: address,
      balance: result.balance,
      unit: 'ETH',
      error: result.error || null
    });
  } catch (error) {
    console.error('[BlockchainRoutes] ETH balance error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ===== TRANSACTION ENDPOINTS =====

/**
 * Transfer tokens
 * POST /api/v1/blockchain/transfer
 */
router.post('/transfer', async (req, res) => {
  try {
    const { toAddress, amount } = req.body;

    if (!toAddress || !amount) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: toAddress, amount'
      });
    }

    if (!toAddress.startsWith('0x') || toAddress.length !== 42) {
      return res.status(400).json({
        success: false,
        error: 'Invalid recipient address format'
      });
    }

    const result = await blockchainService.transferTokens(toAddress, amount);

    res.json({
      success: result.success,
      txHash: result.txHash,
      from: result.from,
      to: toAddress,
      amount: amount,
      status: result.success ? 'confirmed' : 'failed',
      blockNumber: result.blockNumber,
      error: result.error || null
    });
  } catch (error) {
    console.error('[BlockchainRoutes] Transfer error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get transaction receipt
 * GET /api/v1/blockchain/receipt/:txHash
 */
router.get('/receipt/:txHash', async (req, res) => {
  try {
    const { txHash } = req.params;

    if (!txHash.startsWith('0x')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid transaction hash format'
      });
    }

    const result = await blockchainService.getTransactionReceipt(txHash);

    res.json({
      success: result.success,
      txHash: txHash,
      blockNumber: result.blockNumber,
      status: result.status,
      gasUsed: result.gasUsed,
      from: result.from,
      to: result.to,
      value: result.value,
      error: result.error || null
    });
  } catch (error) {
    console.error('[BlockchainRoutes] Receipt error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ===== SIGNATURE ENDPOINTS =====

/**
 * Verify MetaMask signature
 * POST /api/v1/blockchain/verify-signature
 */
router.post('/verify-signature', async (req, res) => {
  try {
    const { message, signature, address } = req.body;

    if (!message || !signature || !address) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: message, signature, address'
      });
    }

    const result = await blockchainService.verifySignature(message, signature, address);

    res.json({
      success: result.success,
      valid: result.success,
      message: message,
      signer: address,
      error: result.error || null
    });
  } catch (error) {
    console.error('[BlockchainRoutes] Signature verification error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ===== GAS ESTIMATION ENDPOINTS =====

/**
 * Estimate gas for transfer
 * POST /api/v1/blockchain/estimate-gas
 */
router.post('/estimate-gas', async (req, res) => {
  try {
    const { toAddress, amount } = req.body;

    if (!toAddress || !amount) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: toAddress, amount'
      });
    }

    const result = await blockchainService.estimateGas('transfer', [toAddress, amount]);
    const gasPrice = await blockchainService.getGasPrice();

    res.json({
      success: result.success,
      gasEstimate: result.gasEstimate,
      gasCostEth: result.gasCostEth,
      gasPrice: gasPrice.gasPrice,
      unit: 'ETH',
      error: result.error || null
    });
  } catch (error) {
    console.error('[BlockchainRoutes] Gas estimation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get current gas price
 * GET /api/v1/blockchain/gas-price
 */
router.get('/gas-price', async (req, res) => {
  try {
    const result = await blockchainService.getGasPrice();

    res.json({
      success: result.success,
      gasPrice: result.gasPrice,
      unit: 'Gwei',
      timestamp: new Date().toISOString(),
      error: result.error || null
    });
  } catch (error) {
    console.error('[BlockchainRoutes] Gas price error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ===== NETWORK ENDPOINTS =====

/**
 * Get network information
 * GET /api/v1/blockchain/network
 */
router.get('/network', async (req, res) => {
  try {
    const result = await blockchainService.getNetworkInfo();

    res.json({
      success: result.success,
      chainId: result.chainId,
      chainName: result.chainName,
      rpcUrl: process.env.ETHEREUM_RPC_URL,
      blockNumber: result.blockNumber,
      gasPrice: result.gasPrice,
      error: result.error || null
    });
  } catch (error) {
    console.error('[BlockchainRoutes] Network info error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ===== CONTRACT ENDPOINTS =====

/**
 * Call contract read method (no gas)
 * POST /api/v1/blockchain/contract/read
 */
router.post('/contract/read', async (req, res) => {
  try {
    const { method, params = [] } = req.body;

    if (!method) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: method'
      });
    }

    const result = await blockchainService.readContract(method, params);

    res.json({
      success: result.success,
      method: method,
      result: result.result,
      error: result.error || null
    });
  } catch (error) {
    console.error('[BlockchainRoutes] Contract read error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Execute contract write method (costs gas)
 * POST /api/v1/blockchain/contract/write
 */
router.post('/contract/write', async (req, res) => {
  try {
    const { method, params = [] } = req.body;

    if (!method) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: method'
      });
    }

    const result = await blockchainService.sendTransaction(method, params);

    res.json({
      success: result.success,
      method: method,
      txHash: result.txHash,
      blockNumber: result.blockNumber,
      status: result.success ? 'confirmed' : 'failed',
      error: result.error || null
    });
  } catch (error) {
    console.error('[BlockchainRoutes] Contract write error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ===== HEALTH CHECK =====

/**
 * Health check endpoint
 * GET /api/v1/blockchain/health
 */
router.get('/health', async (req, res) => {
  try {
    const networkInfo = await blockchainService.getNetworkInfo();

    res.json({
      success: true,
      status: 'healthy',
      blockchain: {
        connected: networkInfo.success,
        chainId: networkInfo.chainId,
        blockNumber: networkInfo.blockNumber
      },
      services: {
        blockchainService: 'active',
        routes: 'active'
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      status: 'unhealthy',
      error: error.message
    });
  }
});

module.exports = router;
