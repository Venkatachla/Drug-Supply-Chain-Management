import axios from 'axios';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = import.meta.env.BASE_URL + 'login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (email, password) => api.post('/auth/login', { email, password }),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  verifyWallet: (walletAddress) => api.post('/auth/verify-wallet', { walletAddress }),
};

// Drug endpoints
export const drugAPI = {
  createBatch: (data) => api.post('/drugs/create', data),
  getDrugDetails: (drugId) => api.get(`/drugs/${drugId}`),
  verifyDrug: (drugId) => api.get(`/drugs/verify/${drugId}`),
  transferDrug: (data) => api.post('/drugs/transfer', data),
  getManufacturerDrugs: () => api.get('/drugs/manufacturer/drugs'),
  getAvailableDrugs: () => api.get('/drugs/available'),
  getUserInventory: () => api.get('/drugs/my-inventory'),
  recallDrug: (drugId) => api.post(`/drugs/recall/${drugId}`),
  getDrugHistory: (drugId) => api.get(`/drugs/history/${drugId}`),
  getAllDrugs: () => api.get('/drugs/admin/all'),
  getDrugBlockchainDetails: (drugId) => api.get(`/drugs/admin/blockchain/${drugId}`),
};

// IoT endpoints
export const iotAPI = {
  recordTemperature: (data) => api.post('/iot/temperature/record', data),
  getTemperatureHistory: (drugId) => api.get(`/iot/temperature/history/${drugId}`),
  getLatestTemperature: (drugId) => api.get(`/iot/temperature/latest/${drugId}`),
  getAlerts: () => api.get('/iot/alerts'),
  batchImportTemperatures: (data) => api.post('/iot/temperature/batch-import', data),
};

export default api;
