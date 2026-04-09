const express = require('express');
const router = express.Router();
const warehouseController = require('../controllers/warehouseController');

router.get('/', warehouseController.getWarehouses);
router.post('/', warehouseController.addWarehouse);

module.exports = router;
