import { format, parseISO } from 'date-fns';

/**
 * Format date to readable string
 */
export const formatDate = (date, formatStr = 'MMM dd, yyyy') => {
  try {
    if (typeof date === 'string') {
      return format(parseISO(date), formatStr);
    }
    return format(new Date(date), formatStr);
  } catch (error) {
    console.error('Date format error:', error);
    return 'Invalid date';
  }
};

/**
 * Format date with time
 */
export const formatDateTime = (date, formatStr = 'MMM dd, yyyy HH:mm') => {
  return formatDate(date, formatStr);
};

/**
 * Truncate address for display
 */
export const truncateAddress = (address, chars = 4) => {
  if (!address) return '';
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
};

/**
 * Copy to clipboard
 */
export const copyToClipboard = (text) => {
  navigator.clipboard.writeText(text);
};

/**
 * Validate email
 */
export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

/**
 * Validate Ethereum address
 */
export const validateAddress = (address) => {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};

/**
 * Get role color
 */
export const getRoleColor = (role) => {
  const colors = {
    'Supplier': 'bg-blue-500',
    'Manufacturer': 'bg-purple-500',
    'Distributor': 'bg-orange-500',
    'Pharmacy': 'bg-green-500',
    'Regulator': 'bg-red-500',
    'Patient': 'bg-gray-500',
  };
  return colors[role] || 'bg-gray-500';
};

/**
 * Get status color
 */
export const getStatusColor = (status) => {
  const colors = {
    'Created': 'bg-gray-500',
    'In Transit': 'bg-yellow-500',
    'In Warehouse': 'bg-blue-500',
    'Dispensed': 'bg-green-500',
    'Recalled': 'bg-red-500',
  };
  return colors[status] || 'bg-gray-500';
};

/**
 * Get temp color based on threshold
 */
export const getTempColor = (temp, min = 2, max = 8) => {
  if (temp < min || temp > max) return 'text-red-500';
  if (temp < min + 1 || temp > max - 1) return 'text-yellow-500';
  return 'text-green-500';
};

/**
 * Format currency
 */
export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
};

/**
 * Parse JWT token
 */
export const parseJWT = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (error) {
    return null;
  }
};

/**
 * Check if token is expired
 */
export const isTokenExpired = (token) => {
  const decoded = parseJWT(token);
  if (!decoded || !decoded.exp) return true;
  return decoded.exp * 1000 < Date.now();
};

/**
 * Convert file to base64
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
  });
};

/**
 * Download file
 */
export const downloadFile = (content, filename, type = 'text/plain') => {
  const element = document.createElement('a');
  element.setAttribute('href', `data:${type};charset=utf-8,${encodeURIComponent(content)}`);
  element.setAttribute('download', filename);
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
};

/**
 * Calculate statistics
 */
export const calculateStats = (data, key) => {
  if (!data || data.length === 0) return { min: 0, max: 0, avg: 0 };
  
  const values = data.map(d => d[key]).filter(v => typeof v === 'number');
  if (values.length === 0) return { min: 0, max: 0, avg: 0 };
  
  return {
    min: Math.min(...values),
    max: Math.max(...values),
    avg: (values.reduce((a, b) => a + b, 0) / values.length).toFixed(2),
  };
};
