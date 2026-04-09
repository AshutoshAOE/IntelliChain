const Company = require('../models/Company');

exports.getCompany = async (req, res) => {
  try {
    let company = await Company.findOne();
    if (!company) {
      // Return a dummy object or handle gracefully if setup hasn't run
      return res.json({ name: 'No Active Company Set' });
    }
    res.json(company);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching company', error: error.message });
  }
};
