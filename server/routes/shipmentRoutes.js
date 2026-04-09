const express = require('express');
const router = express.Router();
const shipmentController = require('../controllers/shipmentController');

router.get('/', shipmentController.getShipments);
router.post('/', shipmentController.addShipment);
router.patch('/:shipmentId/status', shipmentController.updateShipmentStatus);

module.exports = router;
