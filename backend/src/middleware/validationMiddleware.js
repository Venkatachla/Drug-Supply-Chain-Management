/**
 * Validation Middleware
 * Input validation for API endpoints
 */

const { validationResult } = require('express-validator');
const { body, param, query } = require('express-validator');

/**
 * Handle validation errors
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

/**
 * User Registration Validation
 */
const validateRegistration = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),

  body('role')
    .optional()
    .isIn(['MANUFACTURER', 'DISTRIBUTOR', 'PHARMACY', 'REGULATOR', 'PATIENT'])
    .withMessage('Invalid role'),

  handleValidationErrors
];

/**
 * User Login Validation
 */
const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),

  body('password')
    .notEmpty().withMessage('Password is required'),

  handleValidationErrors
];

/**
 * MetaMask Connection Validation
 */
const validateMetaMaskConnection = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format'),

  body('walletAddress')
    .trim()
    .notEmpty().withMessage('Wallet address is required')
    .matches(/^0x[a-fA-F0-9]{40}$/)
    .withMessage('Invalid Ethereum wallet address format'),

  body('signature')
    .trim()
    .notEmpty().withMessage('Signature is required')
    .matches(/^0x[a-fA-F0-9]{130}$/)
    .withMessage('Invalid signature format'),

  handleValidationErrors
];

/**
 * Wallet Creation Validation
 */
const validateWalletCreation = [
  body('userId')
    .notEmpty().withMessage('User ID is required'),

  body('email')
    .optional()
    .isEmail().withMessage('Invalid email format'),

  handleValidationErrors
];

/**
 * Token Transfer Validation
 */
const validateTransfer = [
  body('from')
    .trim()
    .notEmpty().withMessage('From address is required')
    .matches(/^0x[a-fA-F0-9]{40}$/)
    .withMessage('Invalid sender address'),

  body('to')
    .trim()
    .notEmpty().withMessage('To address is required')
    .matches(/^0x[a-fA-F0-9]{40}$/)
    .withMessage('Invalid recipient address'),

  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 0.000001 }).withMessage('Amount must be greater than 0'),

  handleValidationErrors
];

/**
 * Wallet Details Validation
 */
const validateWalletAddress = [
  param('address')
    .trim()
    .matches(/^0x[a-fA-F0-9]{40}$/)
    .withMessage('Invalid wallet address format'),

  handleValidationErrors
];

/**
 * Transaction History Validation
 */
const validateTransactionQuery = [
  param('address')
    .trim()
    .matches(/^0x[a-fA-F0-9]{40}$/)
    .withMessage('Invalid wallet address format'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),

  query('offset')
    .optional()
    .isInt({ min: 0 }).withMessage('Offset must be non-negative'),

  handleValidationErrors
];

/**
 * Drug Data Validation (for blockchain recording)
 */
const validateDrugData = [
  body('name')
    .trim()
    .notEmpty().withMessage('Drug name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Drug name must be 2-100 characters'),

  body('batchNumber')
    .trim()
    .notEmpty().withMessage('Batch number is required')
    .isAlphanumeric().withMessage('Batch number must be alphanumeric'),

  body('quantity')
    .notEmpty().withMessage('Quantity is required')
    .isInt({ min: 1 }).withMessage('Quantity must be at least 1'),

  body('price')
    .notEmpty().withMessage('Price is required')
    .isFloat({ min: 0 }).withMessage('Price must be non-negative'),

  body('manufacturerId')
    .notEmpty().withMessage('Manufacturer ID is required'),

  handleValidationErrors
];

/**
 * Blockchain Transaction Validation
 */
const validateBlockchainTx = [
  body('txHash')
    .trim()
    .notEmpty().withMessage('Transaction hash is required')
    .matches(/^0x[a-fA-F0-9]{64}$/)
    .withMessage('Invalid transaction hash format'),

  handleValidationErrors
];

/**
 * Admin Action Validation
 */
const validateAdminAction = [
  body('action')
    .notEmpty().withMessage('Action is required')
    .isIn(['BLACKLIST', 'UNBLACKLIST', 'SUSPEND', 'ACTIVATE', 'RESET_BALANCE'])
    .withMessage('Invalid admin action'),

  body('reason')
    .optional()
    .isLength({ max: 500 }).withMessage('Reason must not exceed 500 characters'),

  handleValidationErrors
];

/**
 * Pagination Validation
 */
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be at least 1'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),

  query('sort')
    .optional()
    .isIn(['createdAt', 'balance', 'transactions', '-createdAt', '-balance', '-transactions'])
    .withMessage('Invalid sort field'),

  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateRegistration,
  validateLogin,
  validateMetaMaskConnection,
  validateWalletCreation,
  validateTransfer,
  validateWalletAddress,
  validateTransactionQuery,
  validateDrugData,
  validateBlockchainTx,
  validateAdminAction,
  validatePagination
};
