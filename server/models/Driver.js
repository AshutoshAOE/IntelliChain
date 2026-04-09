const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  vehicleType: {
    type: String
  },
  capacity: {
    type: Number
  },
  homeCity: {
    type: String
  },
  status: {
    type: String,
    enum: ['available', 'busy', 'offline']
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  }
}, { timestamps: true });

module.exports = mongoose.model('Driver', driverSchema);
