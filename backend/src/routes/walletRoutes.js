/**
 * Wallet API Routes
 * REST endpoints for wallet creation, initialization, and management
 */

const express = require('express');
const router = express.Router();
const walletController = require('../controllers/walletController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateWalletCreation, validateTransfer } = require('../middleware/validationMiddleware');

// Public routes - No auth required
router.post('/create', 
  validateWalletCreation,
  walletController.createWallet
);

router.post('/initialize',
  validateWalletCreation,
  walletController.initializeBalance
);

router.post('/link-metamask',
  authMiddleware.verifyToken,
  walletController.linkMetaMaskWallet
);

// Protected routes - Auth required
router.get('/details/:address',
  authMiddleware.verifyToken,
  walletController.getWalletDetails
);

router.get('/balance/:address',
  authMiddleware.verifyToken,
  walletController.checkBalance
);

router.get('/verify/:address',
  authMiddleware.verifyToken,
  walletController.verifyInitialBalance
);

// Admin routes
router.get('/all',
  authMiddleware.verifyToken,
  authMiddleware.verifyAdmin,
  walletController.getAllWallets
);

router.post('/deactivate/:address',
  authMiddleware.verifyToken,
  authMiddleware.verifyAdmin,
  walletController.deactivateWallet
);

// Transaction routes
router.post('/transfer',
  authMiddleware.verifyToken,
  validateTransfer,
  walletController.transferTokens
);

router.get('/transactions/:address',
  authMiddleware.verifyToken,
  walletController.getTransactionHistory
);

// Export routes
module.exports = router;
