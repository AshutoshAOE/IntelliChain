const Driver = require('../models/Driver');
const Company = require('../models/Company');

exports.getDrivers = async (req, res) => {
  try {
    const company = await Company.findOne();
    if (!company) {
      return res.status(404).json({ message: 'No active company found' });
    }
    const drivers = await Driver.find({ companyId: company._id });
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching drivers', error: error.message });
  }
};

exports.addDriver = async (req, res) => {
  try {
    const { name, vehicleType, capacity, homeCity, status } = req.body;
    let company = await Company.findOne();
    
    // Automatically create a default company if none exists
    if (!company) {
      company = await Company.create({ name: "Default Company" });
    }
    
    const driver = await Driver.create({
      name,
      vehicleType,
      capacity,
      homeCity,
      status,
      companyId: company._id
    });
    
    res.status(201).json(driver);
  } catch (error) {
    res.status(500).json({ message: 'Error adding driver', error: error.message });
  }
};
