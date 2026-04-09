const Product = require('../models/Product');
const Company = require('../models/Company');

exports.getProducts = async (req, res) => {
  try {
    const company = await Company.findOne();
    if (!company) {
      return res.status(404).json({ message: 'No active company found' });
    }
    const products = await Product.find({ companyId: company._id });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching products', error: error.message });
  }
};
