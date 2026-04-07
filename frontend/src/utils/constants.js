// User Roles
export const USER_ROLES = {
  SUPPLIER: 'SUPPLIER',
  MANUFACTURER: 'MANUFACTURER',
  DISTRIBUTOR: 'DISTRIBUTOR',
  PHARMACY: 'PHARMACY',
  REGULATOR: 'REGULATOR',
  PATIENT: 'PATIENT',
};

export const ROLE_NAMES = {
  'SUPPLIER': 'Supplier',
  'MANUFACTURER': 'Manufacturer',
  'DISTRIBUTOR': 'Distributor',
  'PHARMACY': 'Pharmacy',
  'REGULATOR': 'Regulator',
  'PATIENT': 'Patient',
};

export const ROLE_COLORS = {
  'SUPPLIER': 'blue',
  'MANUFACTURER': 'purple',
  'DISTRIBUTOR': 'orange',
  'PHARMACY': 'green',
  'REGULATOR': 'red',
  'PATIENT': 'gray',
};

// Drug Status
export const DRUG_STATUS = {
  CREATED: 0,
  IN_TRANSIT: 1,
  IN_WAREHOUSE: 2,
  DISPENSED: 3,
  RECALLED: 4,
};

export const STATUS_NAMES = {
  0: 'Created',
  1: 'In Transit',
  2: 'In Warehouse',
  3: 'Dispensed',
  4: 'Recalled',
};

export const STATUS_COLORS = {
  0: 'gray',
  1: 'yellow',
  2: 'blue',
  3: 'green',
  4: 'red',
};

// Temperature Thresholds
export const TEMPERATURE_THRESHOLDS = {
  MIN: 2,
  MAX: 8,
  WARNING: 1,
};

// API endpoints (alternative to service file)
export const API_ENDPOINTS = {
  BASE: import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000',
  AUTH: '/api/auth',
  DRUGS: '/api/drugs',
  IOT: '/api/iot',
};

// Blockchain
export const BLOCKCHAIN_CONFIG = {
  CONTRACT_ADDRESS: import.meta.env.VITE_CONTRACT_ADDRESS,
  NETWORK_ID: import.meta.env.VITE_NETWORK_ID || '11155111',
  NETWORK_NAME: import.meta.env.VITE_NETWORK_NAME || 'sepolia',
  RPC_URL: import.meta.env.VITE_RPC_URL,
};

// Pagination
export const PAGINATION = {
  PAGE_SIZE: 10,
  MAX_ITEMS: 100,
};
