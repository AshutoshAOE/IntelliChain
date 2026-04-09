const express = require('express');
const router = express.Router();
const optimizationController = require('../controllers/optimizationController');

router.get('/:shipmentId', optimizationController.optimizeShipment);

module.exports = router;
