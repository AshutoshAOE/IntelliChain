const express = require('express');
const router = express.Router();
const driverAssignmentController = require('../controllers/driverAssignmentController');

router.get('/:shipmentId', driverAssignmentController.assignDriver);

module.exports = router;
