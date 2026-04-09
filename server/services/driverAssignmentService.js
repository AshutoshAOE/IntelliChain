const optimizationService = require('./optimizationService');
const locationService = require('./locationService');
const Driver = require('../models/Driver');
const ShipmentRequest = require('../models/ShipmentRequest');

exports.assignDriver = async (shipmentId) => {
    const optimizationResult = await optimizationService.optimizeShipment(shipmentId);
    
    if (!optimizationResult.allocations || optimizationResult.allocations.length === 0) {
        throw new Error("Cannot assign driver: No optimal warehouse allocation exists.");
    }

    // Identify primary warehouse (since array is sorted closest first in optimization engine)
    const primaryWarehouseAllocation = optimizationResult.allocations[0];
    const pickupWarehouseCity = primaryWarehouseAllocation.warehouse;

    const shipment = await ShipmentRequest.findById(shipmentId);
    const totalQuantity = shipment.products.reduce((acc, curr) => acc + curr.quantity, 0);

    // Fetch and filter drivers
    const availableDrivers = await Driver.find({ 
        companyId: shipment.companyId,
        status: 'available',
        capacity: { $gte: totalQuantity }
    });

    if (availableDrivers.length === 0) {
        throw new Error("No available drivers found with sufficient capacity.");
    }

    // Calculate distance from driver home city to the primary pickup warehouse
    const driverDistances = [];
    for (const driver of availableDrivers) {
        try {
            const distanceData = await locationService.getDistance(driver.homeCity, pickupWarehouseCity);
            driverDistances.push({
                driver,
                distanceValue: distanceData.distanceValue,
                distanceText: distanceData.distanceText
            });
        } catch (error) {
            console.warn(`Skipping driver ${driver.name} passing from ${driver.homeCity}:`, error.message);
        }
    }

    if (driverDistances.length === 0) {
        throw new Error("Could not resolve location coordinates for any suitable drivers.");
    }

    // Sort by distance ascending to find closest
    driverDistances.sort((a, b) => a.distanceValue - b.distanceValue);
    const bestMatch = driverDistances[0];

    return {
        shipmentId: shipment._id,
        assignedDriver: {
            name: bestMatch.driver.name,
            vehicleType: bestMatch.driver.vehicleType,
            capacity: bestMatch.driver.capacity,
            homeCity: bestMatch.driver.homeCity
        },
        pickupWarehouse: pickupWarehouseCity,
        estimatedDistance: bestMatch.distanceText
    };
};
