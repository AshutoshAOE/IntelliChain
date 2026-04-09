const ShipmentRequest = require('../models/ShipmentRequest');
const Company = require('../models/Company');

exports.getShipments = async (req, res) => {
  try {
    const company = await Company.findOne();
    if (!company) {
      return res.status(404).json({ message: 'No active company found' });
    }
    const shipments = await ShipmentRequest.find({ companyId: company._id })
      .populate('products.productId', 'name')
      .sort({ createdAt: -1 });
      
    res.json(shipments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching shipments', error: error.message });
  }
};

exports.addShipment = async (req, res) => {
  try {
    const { destinationCity, products } = req.body;
    let company = await Company.findOne();
    
    if (!company) {
      company = await Company.create({ name: "Default Company" });
    }
    
    const shipment = await ShipmentRequest.create({
      companyId: company._id,
      destinationCity,
      products
    });
    
    res.status(201).json(shipment);
  } catch (error) {
    res.status(500).json({ message: 'Error adding shipment request', error: error.message });
  }
};

exports.updateShipmentStatus = async (req, res) => {
  try {
    const { shipmentId } = req.params;
    const { status } = req.body;
    
    const shipment = await ShipmentRequest.findByIdAndUpdate(
      shipmentId,
      { status },
      { new: true }
    );
    
    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found" });
    }
    
    res.json(shipment);
  } catch (error) {
    res.status(500).json({ message: 'Error updating shipment status', error: error.message });
  }
};
