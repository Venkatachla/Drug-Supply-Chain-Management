// IoT routes for temperature and sensor data
const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const iotController = require('../controllers/iotController');

// Record temperature (can be from IoT devices or authenticated users)
router.post('/temperature/record', iotController.recordTemperature);

// Get temperature history for a drug
router.get('/temperature/history/:drugId', iotController.getTemperatureHistory);

// Get latest temperature reading
router.get('/temperature/latest/:drugId', iotController.getLatestTemperature);

// Get all alerts (authenticated users)
router.get('/alerts', authenticate, authorize('REGULATOR', 'MANUFACTURER', 'DISTRIBUTOR'), iotController.getAlerts);

// Batch import temperatures (for IoT integration)
router.post('/temperature/batch-import', iotController.batchImportTemperatures);

module.exports = router;
