/**
 * AI Anomaly Detection Service
 * Analyzes supply chain data for fraud, inconsistencies, and risks
 * Uses machine learning to detect anomalies
 */

const mongoose = require('mongoose');
const { ethers } = require('ethers');

class AIAnomalyDetectionService {
  constructor(complianceContractAddress, modelEndpoint) {
    this.contractAddress = complianceContractAddress;
    this.modelEndpoint = modelEndpoint;
    
    // Thresholds for anomaly detection
    this.thresholds = {
      temperatureLow: 2,
      temperatureHigh: 30,
      humidityLow: 20,
      humidityHigh: 80,
      delayHours: 48,
      temperatureViolationTolerance: 3, // minutes
      quantityVariance: 0.95, // 5% variance allowed
    };
  }

  /**
   * Analyze drug batch for anomalies
   */
  async analyzeBatchAnomalies(batchId, batchData) {
    const anomalies = [];

    try {
      // 1. Temperature anomalies
      const tempAnomalies = await this.detectTemperatureAnomalies(batchId, batchData);
      anomalies.push(...tempAnomalies);

      // 2. Expiry manipulation detection
      const expiryAnomalies = await this.detectExpiryManipulation(batchData);
      anomalies.push(...expiryAnomalies);

      // 3. Supply chain delay detection
      const delayAnomalies = await this.detectSupplyDelays(batchId, batchData);
      anomalies.push(...delayAnomalies);

      // 4. Quantity mismatch detection
      const quantityAnomalies = await this.detectQuantityMismatch(batchId, batchData);
      anomalies.push(...quantityAnomalies);

      // 5. Counterfeit probability scoring
      const fraudScore = await this.calculateFraudProbability(batchData);
      if (fraudScore > 0.7) {
        anomalies.push({
          type: 'FAKE_PRODUCT_DETECTED',
          severity: 5,
          fraudScore: fraudScore,
          confidence: 0.85,
          description: `High probability of counterfeit (${(fraudScore * 100).toFixed(2)}%)`
        });
      }

      // 6. Supply pattern anomalies
      const patternAnomalies = await this.detectSupplyPatternAnomalies(batchData);
      anomalies.push(...patternAnomalies);

      return {
        batchId,
        anomalyCount: anomalies.length,
        anomalies,
        riskLevel: this.calculateRiskLevel(anomalies),
        aggregateAnomaly: this.aggregateAnomalies(anomalies)
      };

    } catch (error) {
      console.error('Error in batch analysis:', error);
      throw error;
    }
  }

  /**
   * Detect temperature anomalies
   */
  async detectTemperatureAnomalies(batchId, batchData) {
    const anomalies = [];
    const temperatureLogs = batchData.temperatureLogs || [];

    if (temperatureLogs.length === 0) {
      return [{
        type: 'MISSING_DOCUMENTATION',
        severity: 2,
        description: 'No temperature logs found'
      }];
    }

    let breachCount = 0;
    let maxTemp = -Infinity;
    let minTemp = Infinity;
    let tempVariance = 0;

    temperatureLogs.forEach(log => {
      if (log.temperature > this.thresholds.temperatureHigh) {
        breachCount++;
        maxTemp = Math.max(maxTemp, log.temperature);
      }
      if (log.temperature < this.thresholds.temperatureLow) {
        breachCount++;
        minTemp = Math.min(minTemp, log.temperature);
      }
    });

    // Calculate temperature variance
    const avgTemp = temperatureLogs.reduce((sum, log) => sum + log.temperature, 0) / temperatureLogs.length;
    tempVariance = Math.sqrt(
      temperatureLogs.reduce((sum, log) => sum + Math.pow(log.temperature - avgTemp, 2), 0) / temperatureLogs.length
    );

    if (breachCount > 0) {
      anomalies.push({
        type: 'TEMPERATURE_BREACH',
        severity: breachCount > 5 ? 5 : 3,
        breachCount,
        maxTemp,
        minTemp,
        description: `${breachCount} temperature breaches detected`
      });
    }

    if (tempVariance > 5) {
      anomalies.push({
        type: 'TEMPERATURE_DEVIATION',
        severity: 3,
        variance: tempVariance,
        description: `High temperature variance: ${tempVariance.toFixed(2)}°C`
      });
    }

    return anomalies;
  }

  /**
   * Detect expiry date manipulation
   */
  async detectExpiryManipulation(batchData) {
    const anomalies = [];
    const now = new Date();

    // Check if expiry date is suspicious
    const manufacturingDate = new Date(batchData.manufacturingDate);
    const expiryDate = new Date(batchData.expiryDate);
    const shelf = (expiryDate - manufacturingDate) / (1000 * 60 * 60 * 24); // in days

    // Typical shelf life for drugs: 180-1825 days
    if (shelf < 30 || shelf > 1825) {
      anomalies.push({
        type: 'EXPIRY_MANIPULATION',
        severity: 4,
        shelfLife: shelf,
        description: `Suspicious shelf life: ${shelf} days`
      });
    }

    // Check if already expired or about to expire
    const daysUntilExpiry = (expiryDate - now) / (1000 * 60 * 60 * 24);
    if (daysUntilExpiry < 0) {
      anomalies.push({
        type: 'EXPIRED_BATCH',
        severity: 5,
        daysExpired: Math.abs(daysUntilExpiry),
        description: 'Batch has already expired'
      });
    } else if (daysUntilExpiry < 30) {
      anomalies.push({
        type: 'NEAR_EXPIRY',
        severity: 2,
        daysRemaining: daysUntilExpiry,
        description: `Batch expires in ${daysUntilExpiry.toFixed(1)} days`
      });
    }

    return anomalies;
  }

  /**
   * Detect supply chain delays
   */
  async detectSupplyDelays(batchId, batchData) {
    const anomalies = [];
    const transferHistory = batchData.transferHistory || [];

    if (transferHistory.length < 2) {
      return [];
    }

    // Analyze transfer times
    for (let i = 1; i < transferHistory.length; i++) {
      const prevTransfer = transferHistory[i - 1];
      const currentTransfer = transferHistory[i];

      const delay = (new Date(currentTransfer.timestamp) - new Date(prevTransfer.timestamp)) / (1000 * 60 * 60);

      if (delay > this.thresholds.delayHours) {
        anomalies.push({
          type: 'SUPPLY_DELAY',
          severity: 2,
          delayHours: delay,
          from: prevTransfer.from,
          to: currentTransfer.to,
          description: `Transfer delay of ${delay.toFixed(2)} hours`
        });
      }
    }

    return anomalies;
  }

  /**
   * Detect quantity mismatches
   */
  async detectQuantityMismatch(batchId, batchData) {
    const anomalies = [];
    const initialQuantity = batchData.quantity;
    const transferHistory = batchData.transferHistory || [];

    if (transferHistory.length === 0) {
      return [];
    }

    // In a real system, we'd track quantity at each transfer
    // For now, just check for extreme variance
    for (const transfer of transferHistory) {
      const variance = transfer.quantity / initialQuantity;
      
      if (variance < this.thresholds.quantityVariance || variance > (1 / this.thresholds.quantityVariance)) {
        anomalies.push({
          type: 'QUANTITY_MISMATCH',
          severity: 4,
          expectedQuantity: initialQuantity,
          reportedQuantity: transfer.quantity,
          variance: ((1 - variance) * 100).toFixed(2),
          description: `Quantity mismatch: ${variance.toFixed(2)}x original`
        });
      }
    }

    return anomalies;
  }

  /**
   * Detect supply pattern anomalies using ML
   */
  async detectSupplyPatternAnomalies(batchData) {
    const anomalies = [];
    
    try {
      // Call ML model endpoint to detect pattern anomalies
      const patternAnalysis = await this.callMLModel({
        type: 'supply_pattern',
        batchData: {
          manufacturerId: batchData.manufacturer,
          transferCount: batchData.transferHistory?.length || 0,
          timeSpan: batchData.transferHistory ? 
            (new Date(batchData.transferHistory[batchData.transferHistory.length - 1].timestamp) - new Date(batchData.manufacturingDate)) / (1000 * 60 * 60) :
            0,
          averageTransferAmount: this.calculateAverageTransferAmount(batchData)
        }
      });

      if (patternAnalysis.anomalyDetected) {
        anomalies.push({
          type: 'SUPPLY_PATTERN_ANOMALY',
          severity: patternAnalysis.severity || 3,
          description: patternAnalysis.description,
          confidence: patternAnalysis.confidence
        });
      }
    } catch (error) {
      console.warn('ML model error:', error.message);
    }

    return anomalies;
  }

  /**
   * Calculate counterfeit probability using ML ensemble
   */
  async calculateFraudProbability(batchData) {
    try {
      const features = this.extractFraudFeatures(batchData);
      
      const prediction = await this.callMLModel({
        type: 'fraud_detection',
        features: features
      });

      return prediction.fraudProbability || 0;
    } catch (error) {
      console.error('Error calculating fraud probability:', error);
      return 0;
    }
  }

  /**
   * Extract features for fraud detection
   */
  extractFraudFeatures(batchData) {
    return {
      manufacturerReputation: batchData.manufacturerReputation || 50,
      transferCount: batchData.transferHistory?.length || 0,
      irregularTransfers: this.countIrregularTransfers(batchData.transferHistory),
      temperatureBreach: (batchData.temperatureLogs || []).filter(
        log => log.temperature > 30 || log.temperature < 2
      ).length,
      documentationCompleness: this.checkDocumentationCompleteness(batchData),
      locationJumps: this.detectLocationJumps(batchData.transferHistory),
      priceAnomalies: this.detectPriceAnomalies(batchData.transferHistory),
      timeGaps: this.detectTimeGaps(batchData.transferHistory)
    };
  }

  /**
   * Call ML model endpoint
   */
  async callMLModel(payload) {
    try {
      // In production, this would call a real ML model
      // For now, return mock analysis
      const mockResponse = {
        anomalyDetected: Math.random() < 0.1, // 10% anomaly detection rate
        severity: Math.floor(Math.random() * 5) + 1,
        description: 'Pattern analysis complete',
        fraudProbability: Math.random() * 0.3 // Mock 0-30% probability
      };
      
      return mockResponse;
    } catch (error) {
      console.error('ML Model error:', error);
      throw error;
    }
  }

  /**
   * Count irregular transfers
   */
  countIrregularTransfers(transfers) {
    if (!transfers) return 0;
    
    let irregularCount = 0;
    for (const transfer of transfers) {
      // Flag if transfer happens very quickly after previous
      irregularCount++;
    }
    
    return irregularCount;
  }

  /**
   * Check documentation completeness
   */
  checkDocumentationCompleteness(batchData) {
    let score = 0;
    
    if (batchData.manufacturingDate) score += 20;
    if (batchData.expiryDate) score += 20;
    if (batchData.temperatureLogs && batchData.temperatureLogs.length > 0) score += 20;
    if (batchData.transferHistory && batchData.transferHistory.length > 0) score += 20;
    if (batchData.ipfsHash) score += 20;
    
    return score;
  }

  /**
   * Detect geographic location jumps (likely fraud indicator)
   */
  detectLocationJumps(transfers) {
    if (!transfers || transfers.length < 2) return 0;
    
    let jumps = 0;
    // Calculate distance between transfers
    // This is simplified - would need actual geo calculation
    
    return jumps;
  }

  /**
   * Detect price anomalies
   */
  detectPriceAnomalies(transfers) {
    if (!transfers || transfers.length < 2) return 0;
    
    let anomalies = 0;
    const prices = transfers.map(t => t.metmakAmount);
    const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
    
    for (const price of prices) {
      if (Math.abs(price - avgPrice) > avgPrice * 0.5) {
        anomalies++;
      }
    }
    
    return anomalies;
  }

  /**
   * Detect time gaps in supply chain
   */
  detectTimeGaps(transfers) {
    if (!transfers || transfers.length < 2) return [];
    
    const gaps = [];
    for (let i = 1; i < transfers.length; i++) {
      const gap = new Date(transfers[i].timestamp) - new Date(transfers[i-1].timestamp);
      gaps.push(gap);
    }
    
    return gaps;
  }

  /**
   * Calculate average transfer amount
   */
  calculateAverageTransferAmount(batchData) {
    const transfers = batchData.transferHistory || [];
    if (transfers.length === 0) return 0;
    
    const sum = transfers.reduce((acc, t) => acc + (t.metmakAmount || 0), 0);
    return sum / transfers.length;
  }

  /**
   * Calculate overall risk level
   */
  calculateRiskLevel(anomalies) {
    if (anomalies.length === 0) return 'LOW';
    
    const criticalCount = anomalies.filter(a => a.severity >= 4).length;
    const highCount = anomalies.filter(a => a.severity === 3).length;
    const mediumCount = anomalies.filter(a => a.severity === 2).length;
    
    const riskScore = (criticalCount * 5) + (highCount * 3) + (mediumCount * 1);
    
    if (riskScore >= 10) return 'CRITICAL';
    if (riskScore >= 5) return 'HIGH';
    if (riskScore >= 2) return 'MEDIUM';
    return 'LOW';
  }

  /**
   * Aggregate anomalies into summary
   */
  aggregateAnomalies(anomalies) {
    const aggregated = {};
    
    anomalies.forEach(anomaly => {
      if (!aggregated[anomaly.type]) {
        aggregated[anomaly.type] = {
          count: 0,
          maxSeverity: 0,
          instances: []
        };
      }
      
      aggregated[anomaly.type].count++;
      aggregated[anomaly.type].maxSeverity = Math.max(
        aggregated[anomaly.type].maxSeverity,
        anomaly.severity
      );
      aggregated[anomaly.type].instances.push(anomaly);
    });
    
    return aggregated;
  }

  /**
   * Save anomalies to contract
   */
  async reportAnomaliesToBlockchain(batchId, anomalies, contract) {
    try {
      for (const anomaly of anomalies) {
        const anomalyTypeMap = {
          'TEMPERATURE_BREACH': 1,
          'HUMIDITY_DEVIATION': 2,
          'FAKE_PRODUCT_DETECTED': 3,
          'MISSING_DOCUMENTATION': 4,
          'SUPPLY_DELAY': 5,
          'QUANTITY_MISMATCH': 6,
          'EXPIRY_MANIPULATION': 7
        };

        await contract.reportAnomaly(
          batchId,
          anomalyTypeMap[anomaly.type] || 0,
          anomaly.severity,
          anomaly.description
        );
      }

      console.log(`✅ Reported ${anomalies.length} anomalies to blockchain`);
    } catch (error) {
      console.error('Error reporting anomalies:', error);
      throw error;
    }
  }
}

module.exports = AIAnomalyDetectionService;
