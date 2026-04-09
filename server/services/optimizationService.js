const ShipmentRequest = require('../models/ShipmentRequest');
const Warehouse = require('../models/Warehouse');
const Inventory = require('../models/Inventory');
const locationService = require('./locationService');

exports.optimizeShipment = async (shipmentId) => {
    // 1 & 2. fetch shipment request and required products
    const shipment = await ShipmentRequest.findById(shipmentId).populate('products.productId');
    if (!shipment) {
        throw new Error('Shipment not found');
    }

    // 3. fetch all warehouses belonging to company
    const warehouses = await Warehouse.find({ companyId: shipment.companyId });

    // 4 & 5. calculate distance between warehouse city and shipment destination
    const warehouseDataList = [];
    for (const warehouse of warehouses) {
        try {
            const distanceData = await locationService.getDistance(warehouse.city, shipment.destinationCity);
            warehouseDataList.push({
                warehouse,
                distanceValue: distanceData.distanceValue,
                distanceText: distanceData.distanceText
            });
        } catch (error) {
            console.warn(`Skipping warehouse in ${warehouse.city} due to distance calculation error:`, error.message);
        }
    }

    // 6. sort warehouses by distance ascending
    warehouseDataList.sort((a, b) => a.distanceValue - b.distanceValue);

    // 7. allocate product quantities greedily
    const remainingDemands = shipment.products.map(p => ({
        productId: p.productId._id.toString(),
        productName: p.productId.name,
        quantity: p.quantity
    }));

    const allocations = [];

    for (const wData of warehouseDataList) {
        const warehouseId = wData.warehouse._id.toString();
        
        // Fetch inventory for this specific warehouse
        const inventories = await Inventory.find({ warehouseId: wData.warehouse._id }).populate('productId');
        
        const allocatedProductsForWarehouse = [];

        for (let i = 0; i < remainingDemands.length; i++) {
            const demand = remainingDemands[i];
            if (demand.quantity <= 0) continue;

            const inventoryItem = inventories.find(inv => inv.productId._id.toString() === demand.productId);
            
            if (inventoryItem && inventoryItem.quantity > 0) {
                const quantityToAllocate = Math.min(demand.quantity, inventoryItem.quantity);
                
                // Deduct allocated quantity from remaining demand
                demand.quantity -= quantityToAllocate;
                // Deduct from local inventory available stock
                inventoryItem.quantity -= quantityToAllocate; 
                
                allocatedProductsForWarehouse.push({
                    product: demand.productName,
                    quantity: quantityToAllocate
                });
            }
        }

        if (allocatedProductsForWarehouse.length > 0) {
            let warehouseCoords = null;
            try {
                const wCoords = await locationService.getCoordinates(wData.warehouse.city);
                warehouseCoords = [wCoords.latitude, wCoords.longitude];
            } catch (e) {
                console.error("Coords error", e);
            }

            allocations.push({
                warehouse: wData.warehouse.city,
                products: allocatedProductsForWarehouse,
                distance: wData.distanceText,
                coordinates: warehouseCoords
            });
        }
        
        // Check if all demands are met to optionally break early
        const allMet = remainingDemands.every(d => d.quantity === 0);
        if (allMet) break;
    }

    let destCoords = null;
    try {
        const dCoords = await locationService.getCoordinates(shipment.destinationCity);
        destCoords = [dCoords.latitude, dCoords.longitude];
    } catch (e) {
        console.error("Dest coords error", e);
    }

    return {
        shipmentId: shipment._id,
        destination: shipment.destinationCity,
        destinationCoordinates: destCoords,
        allocations: allocations
    };
};
