// IoT controller for temperature and sensor data
const TemperatureLog = require('../models/TemperatureLog');

// Record temperature reading
const recordTemperature = async (req, res) => {
  try {
    const { drugId, batchNumber, sensorId, temperature, humidity, pressure, sensorLocation, minTemp, maxTemp } = req.body;

    // Validation
    if (!drugId || !batchNumber || !sensorId || temperature === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
      });
    }

    // Check if temperature is abnormal
    const isAbnormal = (minTemp && temperature < minTemp) || (maxTemp && temperature > maxTemp);

    // Create log entry
    const log = new TemperatureLog({
      drugId,
      batchNumber,
      sensorId,
      sensorLocation: sensorLocation || 'Unknown',
      temperature,
      humidity: humidity || null,
      pressure: pressure || null,
      isTemperatureAbnormal: isAbnormal,
      minTemperature: minTemp || null,
      maxTemperature: maxTemp || null,
      alertTriggered: isAbnormal,
      alertMessage: isAbnormal ? `Temperature ${temperature}°C is out of range` : null,
      deviceStatus: 'ACTIVE',
    });

    await log.save();

    // If temperature abnormal, trigger alert (can integrate with notification service)
    if (isAbnormal) {
      console.warn(`⚠️  ALERT: Temperature abnormality detected for drug ${drugId}`);
      // Here you could send notifications, emails, etc.
    }

    res.status(201).json({
      success: true,
      message: 'Temperature recorded successfully',
      data: log,
      alert: isAbnormal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error recording temperature',
      error: error.message,
    });
  }
};

// Get temperature history for a drug
const getTemperatureHistory = async (req, res) => {
  try {
    const { drugId } = req.params;
    const { limit = 100 } = req.query;

    const logs = await TemperatureLog.find({ drugId })
      .sort({ recordedAt: -1 })
      .limit(parseInt(limit));

    // Calculate statistics
    const temps = logs.map(log => log.temperature);
    const stats = {
      count: temps.length,
      avgTemp: temps.length > 0 ? (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(2) : 0,
      minTemp: temps.length > 0 ? Math.min(...temps) : 0,
      maxTemp: temps.length > 0 ? Math.max(...temps) : 0,
      alerts: logs.filter(log => log.alertTriggered).length,
    };

    res.status(200).json({
      success: true,
      count: logs.length,
      stats,
      data: logs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching temperature history',
      error: error.message,
    });
  }
};

// Get latest temperature reading
const getLatestTemperature = async (req, res) => {
  try {
    const { drugId } = req.params;

    const latest = await TemperatureLog.findOne({ drugId }).sort({ recordedAt: -1 });

    if (!latest) {
      return res.status(404).json({
        success: false,
        message: 'No temperature data found',
      });
    }

    res.status(200).json({
      success: true,
      data: latest,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching latest temperature',
      error: error.message,
    });
  }
};

// Get alerts
const getAlerts = async (req, res) => {
  try {
    const { limit = 50 } = req.query;

    const alerts = await TemperatureLog.find({ alertTriggered: true })
      .sort({ recordedAt: -1 })
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching alerts',
      error: error.message,
    });
  }
};

// Batch import temperature readings
const batchImportTemperatures = async (req, res) => {
  try {
    const { readings } = req.body;

    if (!Array.isArray(readings) || readings.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid readings format',
      });
    }

    // Insert all readings
    const results = await TemperatureLog.insertMany(readings);

    res.status(201).json({
      success: true,
      message: `${results.length} temperature readings imported`,
      count: results.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error importing temperatures',
      error: error.message,
    });
  }
};

module.exports = {
  recordTemperature,
  getTemperatureHistory,
  getLatestTemperature,
  getAlerts,
  batchImportTemperatures,
};
