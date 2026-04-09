const mongoose = require('mongoose');

const shipmentRequestSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  destinationCity: {
    type: String,
    required: true
  },
  products: [
    {
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
      },
      quantity: {
        type: Number,
        required: true
      }
    }
  ],
  status: {
    type: String,
    enum: ['created', 'optimized', 'driver_assigned', 'in_transit', 'delivered'],
    default: 'created'
  }
}, { timestamps: true });

module.exports = mongoose.model('ShipmentRequest', shipmentRequestSchema);
