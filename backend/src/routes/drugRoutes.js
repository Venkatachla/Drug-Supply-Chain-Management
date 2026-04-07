// Drug routes
const express = require('express');
const router = express.Router();
const { authenticate, authorize, optionalAuth } = require('../middleware/authMiddleware');
const drugController = require('../controllers/drugController');

// CREATE OPERATIONS (POST) - Must come first
router.post('/create', authenticate, authorize('MANUFACTURER'), drugController.createDrugBatch);
router.post('/transfer', authenticate, authorize('MANUFACTURER', 'DISTRIBUTOR', 'SUPPLIER', 'PHARMACY', 'PATIENT'), drugController.transferDrug);
router.post('/recall', authenticate, authorize('MANUFACTURER', 'REGULATOR'), drugController.recallDrug);

// STATIC GET ROUTES - Must come before dynamic /:drugId route
router.get('/available', authenticate, authorize('DISTRIBUTOR', 'SUPPLIER', 'PHARMACY', 'PATIENT'), drugController.getAvailableDrugs);
router.get('/manufacturer/drugs', authenticate, authorize('MANUFACTURER'), drugController.getManufacturerDrugs);
router.get('/my-inventory', authenticate, drugController.getUserInventory);
router.get('/admin/all', authenticate, authorize('REGULATOR'), drugController.getAllDrugs);
router.get('/debug/all-drugs', authenticate, authorize('MANUFACTURER', 'DISTRIBUTOR', 'REGULATOR'), drugController.getAllDrugs);
router.get('/purchase/history', authenticate, drugController.getPurchaseHistory);
router.get('/transaction/details', authenticate, drugController.getTransactionBlockDetails);

// DYNAMIC ROUTES WITH :drugId - Must come last
router.get('/admin/blockchain/:drugId', authenticate, authorize('REGULATOR'), drugController.getDrugBlockchainDetails);
router.get('/history/:drugId', authenticate, drugController.getTransferHistory);
router.get('/verify/:drugId', drugController.verifyDrug);

// Generic drug details (public, with optional auth) - MUST BE LAST
router.get('/:drugId', optionalAuth, drugController.getDrugDetails);

module.exports = router;
