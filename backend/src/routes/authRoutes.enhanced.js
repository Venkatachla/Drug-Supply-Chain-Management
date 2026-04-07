/**
 * Enhanced Authentication Routes
 * User registration with automatic wallet creation and ₹100 METMAK initialization
 */

const express = require('express');
const router = express.Router();
const authEnhancedController = require('../controllers/authEnhancedController');
const authMiddleware = require('../middleware/authMiddleware');
const { 
  validateRegistration, 
  validateLogin,
  validateMetaMaskConnection
} = require('../middleware/validationMiddleware');

/**
 * PUBLIC ROUTES - No authentication required
 */

/**
 * POST /register
 * Register new user with automatic wallet creation and ₹100 METMAK
 * 
 * Request body:
 * {
 *   "name": "John Doe",
 *   "email": "john@example.com",
 *   "password": "SecurePass@123",
 *   "role": "PHARMACY" // MANUFACTURER, DISTRIBUTOR, PHARMACY, REGULATOR, PATIENT
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "data": {
 *     "user": { "id", "name", "email", "role", "walletAddress" },
 *     "wallet": { "address", "initialBalance", "currency", "rupeeEquivalent" },
 *     "token": "jwt_token_here"
 *   }
 * }
 */
router.post('/register',
  validateRegistration,
  authEnhancedController.registerWithWallet
);

/**
 * POST /login
 * User login to system
 * 
 * Request body:
 * {
 *   "email": "john@example.com",
 *   "password": "SecurePass@123"
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "data": {
 *     "user": { "id", "name", "email", "role", "walletAddress" },
 *     "wallet": { "address", "balance", "currency" },
 *     "token": "jwt_token_here"
 *   }
 * }
 */
router.post('/login',
  validateLogin,
  authEnhancedController.login
);

/**
 * POST /connect-metamask
 * Link existing MetaMask wallet (0x0943...) to user account
 * Automatically initializes ₹100 METMAK if not already done
 * 
 * Request body:
 * {
 *   "email": "john@example.com",
 *   "walletAddress": "0x0943215a4Dc2863deC1D06eec2BFA12DCc061e4E",
 *   "signature": "0x..." // Signature from MetaMask
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "data": {
 *     "linkedWallet": "0x0943215a4Dc2863deC1D06eec2BFA12DCc061e4E",
 *     "initializedWithBalance": true,
 *     "balance": 100,
 *     "currency": "METMAK"
 *   }
 * }
 */
router.post('/connect-metamask',
  validateMetaMaskConnection,
  authEnhancedController.connectMetaMask
);

/**
 * PROTECTED ROUTES - Authentication required
 */

/**
 * GET /profile
 * Get current user profile with wallet details
 * Headers: { "Authorization": "Bearer {token}" }
 * 
 * Response:
 * {
 *   "success": true,
 *   "data": {
 *     "user": { "id", "name", "email", "role", "walletAddress", "createdAt" },
 *     "wallet": {
 *       "address": "0x...",
 *       "balance": 100,
 *       "currency": "METMAK",
 *       "rupeeEquivalent": "₹100",
 *       "initializedAt": "2024-01-15T10:30:00Z"
 *     }
 *   }
 * }
 */
router.get('/profile',
  authMiddleware.verifyToken,
  authEnhancedController.getProfile
);

/**
 * POST /verify-wallet
 * Verify if user's wallet has been initialized with ₹100
 * Headers: { "Authorization": "Bearer {token}" }
 * 
 * Response:
 * {
 *   "success": true,
 *   "data": {
 *     "verified": true,
 *     "walletAddress": "0x...",
 *     "balance": 100,
 *     "isInitialized": true
 *   }
 * }
 */
router.post('/verify-wallet',
  authMiddleware.verifyToken,
  authEnhancedController.verifyWalletInitialization
);

/**
 * POST /logout
 * User logout
 * Headers: { "Authorization": "Bearer {token}" }
 * 
 * Response:
 * {
 *   "success": true,
 *   "message": "Logged out successfully"
 * }
 */
router.post('/logout',
  authMiddleware.verifyToken,
  authEnhancedController.logout
);

/**
 * GET /check-wallet/:address
 * Check if wallet exists and is initialized
 * Public endpoint - no auth required
 * 
 * Response:
 * {
 *   "success": true,
 *   "data": {
 *     "exists": true,
 *     "address": "0x...",
 *     "isInitialized": true,
 *     "balance": 100
 *   }
 * }
 */
router.get('/check-wallet/:address',
  authEnhancedController.checkWalletStatus
);

/**
 * Error handling middleware
 */
router.use((err, req, res, next) => {
  console.error('Auth Route Error:', err);

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: err.message
    });
  }

  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized access'
    });
  }

  if (err.name === 'WalletError') {
    return res.status(400).json({
      success: false,
      error: 'Wallet operation failed',
      details: err.message
    });
  }

  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

module.exports = router;
