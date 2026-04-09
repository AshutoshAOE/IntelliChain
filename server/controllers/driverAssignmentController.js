const driverAssignmentService = require('../services/driverAssignmentService');

exports.assignDriver = async (req, res) => {
    try {
        const { shipmentId } = req.params;
        const result = await driverAssignmentService.assignDriver(shipmentId);
        res.json(result);
    } catch (error) {
        console.error('Driver assignment error:', error);
        res.status(500).json({ message: 'Error assigning driver', error: error.message });
    }
};
