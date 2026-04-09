const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String
  },
  role: {
    type: String,
    enum: ['admin', 'warehouse_manager', 'shipment_manager', 'driver']
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
