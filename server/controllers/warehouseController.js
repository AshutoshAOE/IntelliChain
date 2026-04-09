const Warehouse = require('../models/Warehouse');
const Company = require('../models/Company');

exports.getWarehouses = async (req, res) => {
  try {
    const company = await Company.findOne();
    if (!company) {
      return res.status(404).json({ message: 'No active company found' });
    }
    const warehouses = await Warehouse.find({ companyId: company._id });
    res.json(warehouses);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching warehouses', error: error.message });
  }
};

exports.addWarehouse = async (req, res) => {
  try {
    const { name, city, type } = req.body;
    let company = await Company.findOne();
    
    // Automatically create a default company if none exists
    if (!company) {
      company = await Company.create({ name: "Default Company" });
    }
    
    const warehouse = await Warehouse.create({
      name,
      city,
      type,
      companyId: company._id
    });
    
    res.status(201).json(warehouse);
  } catch (error) {
    res.status(500).json({ message: 'Error adding warehouse', error: error.message });
  }
};
