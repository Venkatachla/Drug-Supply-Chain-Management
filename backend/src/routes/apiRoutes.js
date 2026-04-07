/**
 * Complete API Routes
 * All endpoints for the Drug Supply Chain Management System
 */

const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');

module.exports = function setupRoutes(app, controllers, services) {
  
  // ==================== AUTHENTICATION ROUTES ====================
  const authRoutes = express.Router();

  authRoutes.post('/register', (req, res) => {
    controllers.authController.register(req, res);
  });

  authRoutes.post('/login', (req, res) => {
    controllers.authController.login(req, res);
  });

  authRoutes.post('/wallet-connect', (req, res) => {
    controllers.authController.connectMetaMask(req, res);
  });

  authRoutes.post('/verify-signature', (req, res) => {
    controllers.authController.verifySignature(req, res);
  });

  authRoutes.get('/user-profile', authMiddleware, (req, res) => {
    controllers.authController.getUserProfile(req, res);
  });

  app.use('/api/v1/auth', authRoutes);

  // ==================== DRUG MANAGEMENT ROUTES ====================
  const drugRoutes = express.Router();

  drugRoutes.post('/create-batch', authMiddleware, (req, res) => {
    controllers.drugController.createBatch(req, res);
  });

  drugRoutes.get('/batch/:batchId', (req, res) => {
    controllers.drugController.getBatch(req, res);
  });

  drugRoutes.get('/batch/:batchId/history', (req, res) => {
    controllers.drugController.getBatchHistory(req, res);
  });

  drugRoutes.post('/batch/:batchId/transfer', authMiddleware, (req, res) => {
    controllers.drugController.transferBatch(req, res);
  });

  drugRoutes.post('/batch/:batchId/verify', authMiddleware, (req, res) => {
    controllers.drugController.verifyBatch(req, res);
  });

  drugRoutes.post('/batch/:batchId/recall', authMiddleware, (req, res) => {
    controllers.drugController.recallBatch(req, res);
  });

  drugRoutes.get('/user/:userAddress/batches', (req, res) => {
    controllers.drugController.getUserBatches(req, res);
  });

  drugRoutes.get('/search', (req, res) => {
    controllers.drugController.searchBatches(req, res);
  });

  drugRoutes.get('/analytics', authMiddleware, (req, res) => {
    controllers.drugController.getAnalytics(req, res);
  });

  app.use('/api/v1/drugs', drugRoutes);

  // ==================== TOKEN MANAGEMENT ROUTES ====================
  const tokenRoutes = express.Router();

  tokenRoutes.get('/balance/:walletAddress', (req, res) => {
    controllers.tokenController.getBalance(req, res);
  });

  tokenRoutes.post('/transfer', authMiddleware, (req, res) => {
    controllers.tokenController.transferTokens(req, res);
  });

  tokenRoutes.post('/reward', authMiddleware, (req, res) => {
    controllers.tokenController.rewardForVerification(req, res);
  });

  tokenRoutes.get('/fee-calculator', (req, res) => {
    controllers.tokenController.calculateFee(req, res);
  });

  tokenRoutes.get('/economics', (req, res) => {
    controllers.tokenController.getTokenEconomics(req, res);
  });

  tokenRoutes.get('/history/:walletAddress', (req, res) => {
    controllers.tokenController.getTransactionHistory(req, res);
  });

  tokenRoutes.post('/staking/calculate-rewards', (req, res) => {
    controllers.tokenController.calculateStakingRewards(req, res);
  });

  app.use('/api/v1/tokens', tokenRoutes);

  // ==================== IoT SENSOR ROUTES ====================
  const iotRoutes = express.Router();

  iotRoutes.post('/sensor/register', authMiddleware, (req, res) => {
    controllers.iotController.registerSensor(req, res);
  });

  iotRoutes.post('/sensor/data', (req, res) => {
    controllers.iotController.submitSensorData(req, res);
  });

  iotRoutes.get('/batch/:batchId/sensor-data', (req, res) => {
    controllers.iotController.getBatchSensorData(req, res);
  });

  iotRoutes.get('/sensors/active', (req, res) => {
    controllers.iotController.getActiveSensors(req, res);
  });

  iotRoutes.get('/sensor/:deviceId', (req, res) => {
    controllers.iotController.getSensor(req, res);
  });

  iotRoutes.delete('/sensor/:deviceId', authMiddleware, (req, res) => {
    controllers.iotController.deactivateSensor(req, res);
  });

  iotRoutes.get('/batch/:batchId/route-efficiency', (req, res) => {
    controllers.iotController.calculateRouteEfficiency(req, res);
  });

  app.use('/api/v1/iot', iotRoutes);

  // ==================== COMPLIANCE & VERIFICATION ROUTES ====================
  const complianceRoutes = express.Router();

  complianceRoutes.post('/batch/:batchId/compliance-score', authMiddleware, (req, res) => {
    controllers.drugController.updateComplianceScore(req, res);
  });

  complianceRoutes.post('/batch/:batchId/report-anomaly', authMiddleware, (req, res) => {
    controllers.drugController.reportAnomaly(req, res);
  });

  complianceRoutes.get('/batch/:batchId/anomalies', (req, res) => {
    controllers.drugController.getBatchAnomalies(req, res);
  });

  complianceRoutes.post('/anomaly/:anomalyId/resolve', authMiddleware, (req, res) => {
    controllers.drugController.resolveAnomaly(req, res);
  });

  complianceRoutes.post('/batch/:batchId/audit', authMiddleware, (req, res) => {
    controllers.drugController.completeAudit(req, res);
  });

  complianceRoutes.get('/batch/:batchId/audit-logs', (req, res) => {
    controllers.drugController.getAuditLogs(req, res);
  });

  complianceRoutes.post('/batch/:batchId/approve', authMiddleware, (req, res) => {
    controllers.drugController.approveBatch(req, res);
  });

  complianceRoutes.get('/batch/:batchId/approval-status', (req, res) => {
    controllers.drugController.getApprovalStatus(req, res);
  });

  app.use('/api/v1/compliance', complianceRoutes);

  // ==================== DASHBOARD ROUTES ====================
  const dashboardRoutes = express.Router();

  dashboardRoutes.get('/overview', authMiddleware, (req, res) => {
    controllers.drugController.getDashboardOverview(req, res);
  });

  dashboardRoutes.get('/supply-chain', authMiddleware, (req, res) => {
    controllers.drugController.getSupplyChainVisualization(req, res);
  });

  dashboardRoutes.get('/statistics', authMiddleware, (req, res) => {
    controllers.drugController.getDashboardStatistics(req, res);
  });

  dashboardRoutes.get('/role-specific/:role', authMiddleware, (req, res) => {
    controllers.drugController.getRoleSpecificDashboard(req, res);
  });

  dashboardRoutes.get('/pending-actions', authMiddleware, (req, res) => {
    controllers.drugController.getPendingActions(req, res);
  });

  dashboardRoutes.get('/compliance-status', authMiddleware, (req, res) => {
    controllers.drugController.getComplianceStatus(req, res);
  });

  app.use('/api/v1/dashboard', dashboardRoutes);

  // ==================== BLOCKCHAIN TRANSACTION ROUTES ====================
  const transactionRoutes = express.Router();

  transactionRoutes.post('/initiate', authMiddleware, (req, res) => {
    controllers.blockchainController.initiateTransaction(req, res);
  });

  transactionRoutes.get('/:txHash', (req, res) => {
    controllers.blockchainController.getTransaction(req, res);
  });

  transactionRoutes.get('/status/:txHash', (req, res) => {
    controllers.blockchainController.getTransactionStatus(req, res);
  });

  transactionRoutes.post('/contract-call', authMiddleware, (req, res) => {
    controllers.blockchainController.callContract(req, res);
  });

  transactionRoutes.get('/gas-price', (req, res) => {
    controllers.blockchainController.getGasPrice(req, res);
  });

  app.use('/api/v1/transactions', transactionRoutes);

  // ==================== USER MANAGEMENT ROUTES ====================
  const userRoutes = express.Router();

  userRoutes.post('/register-user', authMiddleware, (req, res) => {
    controllers.drugController.registerUser(req, res);
  });

  userRoutes.get('/:userAddress', (req, res) => {
    controllers.drugController.getUser(req, res);
  });

  userRoutes.put('/:userAddress/profile', authMiddleware, (req, res) => {
    controllers.drugController.updateUserProfile(req, res);
  });

  userRoutes.get('/:userAddress/reputation', (req, res) => {
    controllers.drugController.getUserReputation(req, res);
  });

  userRoutes.post('/:userAddress/rate', authMiddleware, (req, res) => {
    controllers.drugController.rateUser(req, res);
  });

  app.use('/api/v1/users', userRoutes);

  // ==================== QUALITY ASSURANCE ROUTES ====================
  const qaRoutes = express.Router();

  qaRoutes.post('/test-batch', authMiddleware, (req, res) => {
    controllers.drugController.createTestBatch(req, res);
  });

  qaRoutes.get('/test-results', authMiddleware, (req, res) => {
    controllers.drugController.getTestResults(req, res);
  });

  qaRoutes.post('/quality-check/:batchId', authMiddleware, (req, res) => {
    controllers.drugController.performQualityCheck(req, res);
  });

  app.use('/api/v1/qa', qaRoutes);

  // ==================== IPFS/STORAGE ROUTES ====================
  const storageRoutes = express.Router();

  storageRoutes.post('/upload', authMiddleware, (req, res) => {
    controllers.storageController?.uploadToIPFS(req, res) ||
    res.status(501).json({ error: 'Storage controller not implemented' });
  });

  storageRoutes.get('/:hash', (req, res) => {
    controllers.storageController?.getFromIPFS(req, res) ||
    res.status(501).json({ error: 'Storage controller not implemented' });
  });

  app.use('/api/v1/storage', storageRoutes);

  // ==================== HEALTH CHECK ROUTES ====================
  app.get('/health', (req, res) => {
    res.json({
      status: 'OK',
      timestamp: new Date(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development'
    });
  });

  app.get('/api/v1/health', (req, res) => {
    res.json({
      status: 'OK',
      version: '1.0',
      blockchain: 'Ethereum',
      database: 'MongoDB',
      timestamp: new Date()
    });
  });

  // ==================== ERROR HANDLING ====================
  app.use((err, req, res, next) => {
    console.error('API Error:', err);
    res.status(err.status || 500).json({
      error: err.message || 'Internal server error',
      path: req.path,
      method: req.method
    });
  });

  // ==================== 404 HANDLER ====================
  app.use((req, res) => {
    res.status(404).json({
      error: 'Endpoint not found',
      path: req.path,
      method: req.method
    });
  });

  return app;
};
