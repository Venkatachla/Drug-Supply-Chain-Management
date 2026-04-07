/**
 * IoT Sensor Data Service
 * Collects, validates, and processes sensor data from temperature/humidity/GPS devices
 */

const mongoose = require('mongoose');
const TemperatureLogSchema = require('../models/TemperatureLog');

class IoTSensorService {
  
  constructor(aiAnomalyService) {
    this.aiAnomalyService = aiAnomalyService;
    this.sensorRegistry = new Map(); // In-memory registry of connected sensors
  }

  /**
   * Register IoT sensor device
   */
  async registerSensor(deviceId, sensorInfo) {
    const {
      name,
      location,
      type, // TEMPERATURE, HUMIDITY, GPS, COMBINED
      manufacturer,
      accuracy,
      updateInterval = 300 // 5 minutes default
    } = sensorInfo;

    try {
      const sensor = {
        deviceId,
        name,
        location,
        type,
        manufacturer,
        accuracy,
        updateInterval,
        registeredAt: new Date(),
        isActive: true,
        lastHeartbeat: null,
        dataPoints: 0
      };

      this.sensorRegistry.set(deviceId, sensor);
      console.log(`✅ Sensor registered: ${deviceId} (${type})`);

      return sensor;
    } catch (error) {
      console.error('Error registering sensor:', error);
      throw error;
    }
  }

  /**
   * Receive sensor data from device
   */
  async processSensorData(deviceId, batchId, sensorPayload) {
    try {
      const sensor = this.sensorRegistry.get(deviceId);
      if (!sensor) {
        throw new Error(`Sensor ${deviceId} not registered`);
      }

      const {
        temperature,
        humidity,
        latitude,
        longitude,
        timestamp = new Date(),
        altitude,
        pressure,
        signalStrength
      } = sensorPayload;

      // Validate sensor data
      this.validateSensorData(sensorPayload);

      // Create temperature log record
      const logRecord = new TemperatureLogSchema({
        batchId,
        deviceId,
        temperature: temperature || null,
        humidity: humidity || null,
        location: {
          lat: latitude || 0,
          lon: longitude || 0,
          altitude: altitude || 0
        },
        pressure: pressure || null,
        signalStrength: signalStrength || null,
        timestamp,
        receivedAt: new Date(),
        isValid: true
      });

      await logRecord.save();

      // Update sensor heartbeat and stats
      sensor.lastHeartbeat = new Date();
      sensor.dataPoints++;

      // Flag if temperature is out of range
      if (temperature && this.isTemperatureBreach(temperature)) {
        return {
          success: true,
          warning: true,
          message: 'Temperature out of safe range',
          temperature,
          severity: this.calculateTemperatureSeverity(temperature)
        };
      }

      return {
        success: true,
        warning: false,
        message: 'Sensor data recorded',
        recordId: logRecord._id
      };

    } catch (error) {
      console.error('Error processing sensor data:', error);
      throw error;
    }
  }

  /**
   * Validate sensor payload
   */
  validateSensorData(payload) {
    if (typeof payload !== 'object') {
      throw new Error('Invalid payload format');
    }

    // At least one measurement must be present
    const hasData = payload.temperature !== undefined ||
                    payload.humidity !== undefined ||
                    payload.latitude !== undefined;

    if (!hasData) {
      throw new Error('No sensor data provided');
    }

    // Validate temperature range if present
    if (payload.temperature !== undefined) {
      const temp = payload.temperature;
      if (typeof temp !== 'number' || temp < -10 || temp > 60) {
        throw new Error('Invalid temperature reading');
      }
    }

    // Validate humidity if present
    if (payload.humidity !== undefined) {
      const humidity = payload.humidity;
      if (typeof humidity !== 'number' || humidity < 0 || humidity > 100) {
        throw new Error('Invalid humidity reading');
      }
    }

    // Validate coordinates if present
    if (payload.latitude !== undefined && payload.longitude !== undefined) {
      const lat = payload.latitude;
      const lon = payload.longitude;
      if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
        throw new Error('Invalid coordinates');
      }
    }

    return true;
  }

  /**
   * Check if temperature is a breach
   */
  isTemperatureBreach(temperature) {
    const MIN_TEMP = 2;
    const MAX_TEMP = 30;
    return temperature < MIN_TEMP || temperature > MAX_TEMP;
  }

  /**
   * Calculate temperature severity (1-5)
   */
  calculateTemperatureSeverity(temperature) {
    const MIN_TEMP = 2;
    const MAX_TEMP = 30;
    const CRITICAL_LOW = -5;
    const CRITICAL_HIGH = 40;

    if (temperature <= CRITICAL_LOW || temperature >= CRITICAL_HIGH) {
      return 5; // Critical
    } else if (temperature < MIN_TEMP || temperature > MAX_TEMP) {
      return 3; // High
    }
    return 1; // Low
  }

  /**
   * Get sensor data for batch
   */
  async getBatchSensorData(batchId, options = {}) {
    try {
      const {
        deviceId = null,
        from = null,
        to = null,
        limit = 1000
      } = options;

      let query = { batchId };

      if (deviceId) {
        query.deviceId = deviceId;
      }

      if (from && to) {
        query.timestamp = {
          $gte: new Date(from),
          $lte: new Date(to)
        };
      }

      const logs = await TemperatureLogSchema
        .find(query)
        .limit(limit)
        .sort({ timestamp: -1 });

      // Calculate statistics
      const stats = this.calculateSensorStatistics(logs);

      return {
        batchId,
        logCount: logs.length,
        logs,
        statistics: stats
      };

    } catch (error) {
      console.error('Error retrieving sensor data:', error);
      throw error;
    }
  }

  /**
   * Calculate statistics from sensor logs
   */
  calculateSensorStatistics(logs) {
    if (logs.length === 0) {
      return {
        avgTemperature: null,
        minTemperature: null,
        maxTemperature: null,
        avgHumidity: null,
        breachCount: 0,
        recordSpan: null
      };
    }

    const temperatures = logs
      .filter(log => log.temperature !== null)
      .map(log => log.temperature);

    const humidities = logs
      .filter(log => log.humidity !== null)
      .map(log => log.humidity);

    const avgTemp = temperatures.length > 0
      ? temperatures.reduce((a, b) => a + b) / temperatures.length
      : null;

    const minTemp = temperatures.length > 0 ? Math.min(...temperatures) : null;
    const maxTemp = temperatures.length > 0 ? Math.max(...temperatures) : null;

    const avgHumidity = humidities.length > 0
      ? humidities.reduce((a, b) => a + b) / humidities.length
      : null;

    const breachCount = temperatures.filter(t => this.isTemperatureBreach(t)).length;

    const recordSpan = logs.length > 1
      ? (new Date(logs[0].timestamp) - new Date(logs[logs.length - 1].timestamp)) / (1000 * 60 * 60)
      : 0;

    return {
      avgTemperature: avgTemp?.toFixed(2) || null,
      minTemperature: minTemp?.toFixed(2) || null,
      maxTemperature: maxTemp?.toFixed(2) || null,
      avgHumidity: avgHumidity?.toFixed(2) || null,
      breachCount,
      breachPercentage: ((breachCount / temperatures.length) * 100).toFixed(2),
      recordSpan: `${recordSpan.toFixed(2)} hours`,
      totalRecords: logs.length
    };
  }

  /**
   * Get active sensors
   */
  getActiveSensors(filter = null) {
    const activeSensors = [];

    this.sensorRegistry.forEach((sensor, deviceId) => {
      if (sensor.isActive) {
        const healthScore = this.calculateSensorHealth(sensor);
        
        if (filter === null || sensor.type === filter) {
          activeSensors.push({
            ...sensor,
            healthScore
          });
        }
      }
    });

    return activeSensors.sort((a, b) => b.healthScore - a.healthScore);
  }

  /**
   * Calculate sensor health score
   */
  calculateSensorHealth(sensor) {
    const now = new Date();
    const heartbeatAge = sensor.lastHeartbeat ? (now - sensor.lastHeartbeat) / 1000 : 999999;

    let score = 100;

    // Deduct points based on heartbeat age
    if (heartbeatAge > 3600) score -= 50; // No data for > 1 hour
    else if (heartbeatAge > 600) score -= 20; // No data for > 10 min
    
    // Bonus for consistent data
    if (sensor.dataPoints > 1000) score += 10;
    if (sensor.dataPoints > 10000) score += 20;

    return Math.min(score, 100);
  }

  /**
   * Deactivate sensor
   */
  deactivateSensor(deviceId) {
    const sensor = this.sensorRegistry.get(deviceId);
    if (sensor) {
      sensor.isActive = false;
      console.log(`❌ Sensor deactivated: ${deviceId}`);
      return true;
    }
    return false;
  }

  /**
   * Get sensor by device ID
   */
  getSensor(deviceId) {
    return this.sensorRegistry.get(deviceId);
  }

  /**
   * Get all registered sensors
   */
  getAllSensors() {
    return Array.from(this.sensorRegistry.values());
  }

  /**
   * Calculate shipping route efficiency
   */
  async calculateRouteEfficiency(batchId) {
    try {
      const batchData = await TemperatureLogSchema.find({ batchId });
      
      if (batchData.length === 0) {
        return null;
      }

      // Extract locations
      const locations = batchData
        .filter(log => log.location && log.location.lat && log.location.lon)
        .map(log => ({
          lat: log.location.lat,
          lon: log.location.lon,
          timestamp: log.timestamp
        }));

      // Calculate total distance traveled (simplified)
      let totalDistance = 0;
      for (let i = 1; i < locations.length; i++) {
        const distance = this.calculateDistance(
          locations[i - 1].lat,
          locations[i - 1].lon,
          locations[i].lat,
          locations[i].lon
        );
        totalDistance += distance;
      }

      // Calculate ideal distance (great circle)
      const idealDistance = this.calculateDistance(
        locations[0].lat,
        locations[0].lon,
        locations[locations.length - 1].lat,
        locations[locations.length - 1].lon
      );

      const effectiveness = (idealDistance / totalDistance) * 100;

      return {
        actualDistance: totalDistance.toFixed(2),
        idealDistance: idealDistance.toFixed(2),
        efficiency: effectiveness.toFixed(2),
        locations: locations.length,
        rating: effectiveness > 80 ? 'EXCELLENT' : effectiveness > 60 ? 'GOOD' : 'POOR'
      };

    } catch (error) {
      console.error('Error calculating route efficiency:', error);
      return null;
    }
  }

  /**
   * Calculate distance using Haversine formula (in km)
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}

module.exports = IoTSensorService;
