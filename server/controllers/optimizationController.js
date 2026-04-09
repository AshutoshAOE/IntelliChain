const optimizationService = require('../services/optimizationService');

exports.optimizeShipment = async (req, res) => {
    try {
        const { shipmentId } = req.params;
        const result = await optimizationService.optimizeShipment(shipmentId);
        res.json(result);
    } catch (error) {
        console.error('Optimization error:', error);
        res.status(500).json({ message: 'Error optimizing shipment', error: error.message });
    }
};
