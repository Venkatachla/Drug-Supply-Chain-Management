// TemperatureLog schema and model for IoT sensors
const mongoose = require('mongoose');

const TemperatureLogSchema = new mongoose.Schema(
  {
    // Reference to drug batch
    drugId: {
      type: Number,
      required: true,
    },

    batchNumber: {
      type: String,
      required: true,
    },

    // Sensor information
    sensorId: {
      type: String,
      required: [true, 'Sensor ID is required'],
    },

    sensorLocation: {
      type: String,
      required: false,
    },

    // Temperature readings
    temperature: {
      type: Number,
      required: [true, 'Temperature is required'],
    },

    humidity: {
      type: Number,
      required: false,
    },

    pressure: {
      type: Number,
      required: false,
    },

    // Threshold monitoring
    isTemperatureAbnormal: {
      type: Boolean,
      default: false,
    },

    minTemperature: {
      type: Number,
      required: false,
    },

    maxTemperature: {
      type: Number,
      required: false,
    },

    // Current location
    location: {
      type: String,
      required: false,
    },

    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
      },
    },

    // Alert details
    alertTriggered: {
      type: Boolean,
      default: false,
    },

    alertMessage: {
      type: String,
      required: false,
    },

    // Timestamp
    recordedAt: {
      type: Date,
      default: Date.now,
    },

    // Device info
    deviceBattery: {
      type: Number,
      required: false,
    },

    deviceStatus: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'LOW_BATTERY', 'ERROR'],
      default: 'ACTIVE',
    },

    // Metadata
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Create geospatial index for location queries
TemperatureLogSchema.index({ 'coordinates': '2dsphere' });
TemperatureLogSchema.index({ drugId: 1, recordedAt: -1 });
TemperatureLogSchema.index({ batchNumber: 1 });
TemperatureLogSchema.index({ sensorId: 1 });

module.exports = mongoose.model('TemperatureLog', TemperatureLogSchema);
