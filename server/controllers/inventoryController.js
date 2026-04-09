const Inventory = require('../models/Inventory');

exports.getInventoryByWarehouse = async (req, res) => {
  try {
    const { warehouseId } = req.params;
    const inventory = await Inventory.find({ warehouseId }).populate('productId', 'name unit');
    // Map output to flattened format matching frontend expectation
    const formatted = inventory.map(item => ({
      _id: item._id,
      productId: item.productId._id,
      productName: item.productId.name,
      unit: item.productId.unit,
      quantity: item.quantity
    }));
    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching inventory', error: error.message });
  }
};

exports.addOrUpdateInventory = async (req, res) => {
  try {
    const { warehouseId, productId, quantity } = req.body;
    
    let inventoryItem = await Inventory.findOne({ warehouseId, productId });
    
    if (inventoryItem) {
      inventoryItem.quantity = Number(quantity); // update absolute quantity
      await inventoryItem.save();
    } else {
      inventoryItem = await Inventory.create({ warehouseId, productId, quantity: Number(quantity) });
    }
    
    res.json(inventoryItem);
  } catch (error) {
    res.status(500).json({ message: 'Error updating inventory', error: error.message });
  }
};
