const express = require('express');
const router = express.Router();
const Company = require('../models/Company');
const Warehouse = require('../models/Warehouse');
const Driver = require('../models/Driver');
const Product = require('../models/Product');
const User = require('../models/User');

router.post('/create-sample-data', async (req, res) => {
  try {
    // Optional: Clear existing data to avoid duplicates on multiple runs
    await Company.deleteMany({});
    await Warehouse.deleteMany({});
    await Driver.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});

    // 1. Create Company
    const company = await Company.create({
      name: "XYZ Logistics"
    });

    // 2. Create Warehouses
    await Warehouse.insertMany([
      { name: "Pune Warehouse", city: "Pune", type: "primary", companyId: company._id },
      { name: "Mumbai Hub", city: "Mumbai", type: "hub", companyId: company._id },
      { name: "Delhi Warehouse", city: "Delhi", type: "primary", companyId: company._id },
      { name: "Hyderabad Hub", city: "Hyderabad", type: "hub", companyId: company._id }
    ]);

    // 3. Create Drivers
    await Driver.insertMany([
      { name: "Rahul", vehicleType: "truck", capacity: 300, homeCity: "Pune", status: "available", companyId: company._id },
      { name: "Amit", vehicleType: "van", capacity: 150, homeCity: "Mumbai", status: "available", companyId: company._id },
      { name: "Sneha", vehicleType: "van", capacity: 120, homeCity: "Delhi", status: "available", companyId: company._id }
    ]);

    // 4. Create Products
    await Product.insertMany([
      { name: "Product A", unit: "units", companyId: company._id },
      { name: "Product B", unit: "kg", companyId: company._id },
      { name: "Product C", unit: "boxes", companyId: company._id }
    ]);

    res.json({ message: "Sample data created" });
  } catch (error) {
    console.error('Error creating sample data:', error);
    res.status(500).json({ message: "Failed to create sample data", error: error.message });
  }
});

module.exports = router;
