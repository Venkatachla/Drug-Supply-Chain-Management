/**
 * Supply Chain Enforcement Service
 * Enforces role-based purchasing rules where drugs can only move through authorized paths
 */

// Define the supply chain hierarchy
// Manufacturer → Distributor → Supplier → Pharmacy → Patient
const SUPPLY_CHAIN_ROLES = {
  MANUFACTURER: 0,
  DISTRIBUTOR: 1,
  SUPPLIER: 2,
  PHARMACY: 3,
  PATIENT: 4,
  REGULATOR: 5,
};

// Define valid transfer paths (from -> to)
const VALID_TRANSFERS = {
  MANUFACTURER: ['DISTRIBUTOR'], // Manufacturer can only sell to distributor
  DISTRIBUTOR: ['SUPPLIER'], // Distributor can only sell to supplier
  SUPPLIER: ['PHARMACY'], // Supplier can only sell to pharmacy
  PHARMACY: ['PATIENT'], // Pharmacy can only sell to patient
  PATIENT: [], // Patient cannot sell
  REGULATOR: [], // Regulator cannot sell (read-only)
};

/**
 * Check if a user can purchase drugs from a seller
 * @param {string} buyerRole - Role of the buyer
 * @param {string} sellerRole - Role of the seller
 * @returns {object} - { allowed: boolean, reason: string }
 */
export const canPurchaseFrom = (buyerRole, sellerRole) => {
  // Validate roles
  if (!VALID_TRANSFERS.hasOwnProperty(sellerRole)) {
    return { allowed: false, reason: `Invalid seller role: ${sellerRole}` };
  }

  if (!VALID_TRANSFERS.hasOwnProperty(buyerRole)) {
    return { allowed: false, reason: `Invalid buyer role: ${buyerRole}` };
  }

  // Check if the transfer is allowed
  const allowedToSellTo = VALID_TRANSFERS[sellerRole];
  
  if (!allowedToSellTo.includes(buyerRole)) {
    return {
      allowed: false,
      reason: `${sellerRole} cannot sell to ${buyerRole}. ${sellerRole} can only sell to: ${allowedToSellTo.join(', ')}`,
    };
  }

  return { allowed: true, reason: 'Transaction allowed' };
};

/**
 * Get the next allowed roles after current role
 * @param {string} currentRole - Current user's role
 * @returns {array} - Array of roles that can buy from this user
 */
export const getNextAllowedRoles = (currentRole) => {
  if (!VALID_TRANSFERS.hasOwnProperty(currentRole)) {
    return [];
  }
  return VALID_TRANSFERS[currentRole];
};

/**
 * Get all available sellers for a buyer
 * @param {string} buyerRole - Role of the buyer
 * @returns {array} - Array of roles that can sell to this buyer
 */
export const getAvailableSellers = (buyerRole) => {
  const sellers = [];
  
  for (const [sellerRole, canSellTo] of Object.entries(VALID_TRANSFERS)) {
    if (canSellTo.includes(buyerRole)) {
      sellers.push(sellerRole);
    }
  }

  return sellers;
};

/**
 * Get supply chain description for a role
 * @param {string} role - User's role
 * @returns {object} - Description of role's position in supply chain
 */
export const getSupplyChainDescription = (role) => {
  const descriptions = {
    MANUFACTURER: {
      position: 'Beginning',
      canSellTo: ['Distributor'],
      canBuyFrom: [],
      description: 'Creates and distributes drug batches to distributors.',
    },
    DISTRIBUTOR: {
      position: 'Second',
      canSellTo: ['Supplier'],
      canBuyFrom: ['Manufacturer'],
      description: 'Purchases batches from manufacturers and distributes to suppliers.',
    },
    SUPPLIER: {
      position: 'Third',
      canSellTo: ['Pharmacy'],
      canBuyFrom: ['Distributor'],
      description: 'Purchases from distributors and supplies to pharmacies.',
    },
    PHARMACY: {
      position: 'Fourth',
      canSellTo: ['Patient'],
      canBuyFrom: ['Supplier'],
      description: 'Purchases from suppliers and dispenses to patients.',
    },
    PATIENT: {
      position: 'End',
      canSellTo: [],
      canBuyFrom: ['Pharmacy'],
      description: 'End consumer, can only purchase from pharmacies.',
    },
    REGULATOR: {
      position: 'Oversight',
      canSellTo: [],
      canBuyFrom: [],
      description: 'Monitors supply chain compliance and can audit transactions.',
    },
  };

  return descriptions[role] || null;
};

/**
 * Validate a complete purchase transaction
 * @param {object} transaction - Transaction details
 * @returns {object} - { valid: boolean, errors: array }
 */
export const validateTransaction = (transaction) => {
  const { buyerRole, sellerRole, drugBatchId, quantity, expiryDate } = transaction;
  const errors = [];

  // Check required fields
  if (!buyerRole) errors.push('Buyer role is required');
  if (!sellerRole) errors.push('Seller role is required');
  if (!drugBatchId) errors.push('Drug batch ID is required');
  if (!quantity || quantity <= 0) errors.push('Quantity must be greater than 0');
  if (!expiryDate) errors.push('Expiry date is required');

  // Skip role validation if we have errors
  if (errors.length > 0) {
    return { valid: false, errors };
  }

  // Check if purchase is allowed
  const rolesCheck = canPurchaseFrom(buyerRole, sellerRole);
  if (!rolesCheck.allowed) {
    errors.push(rolesCheck.reason);
  }

  // Check expiry date
  if (new Date(expiryDate) < new Date()) {
    errors.push('Drug batch has expired');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Get role hierarchy level (lower = earlier in supply chain)
 * @param {string} role - User's role
 * @returns {number} - Hierarchy level
 */
export const getRoleLevel = (role) => {
  const levels = {
    MANUFACTURER: 0,
    DISTRIBUTOR: 1,
    SUPPLIER: 2,
    PHARMACY: 3,
    PATIENT: 4,
    REGULATOR: -1, // Special: oversight role
  };
  return levels[role] ?? -2; // Invalid role
};

/**
 * Check if buyer is downstream from seller in supply chain
 * @param {string} buyerRole - Buyer's role
 * @param {string} sellerRole - Seller's role
 * @returns {boolean}
 */
export const isBuyerDownstream = (buyerRole, sellerRole) => {
  return getRoleLevel(buyerRole) > getRoleLevel(sellerRole);
};

export default {
  canPurchaseFrom,
  getNextAllowedRoles,
  getAvailableSellers,
  getSupplyChainDescription,
  validateTransaction,
  getRoleLevel,
  isBuyerDownstream,
};
