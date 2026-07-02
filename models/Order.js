const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pickupAddress: { type: String, required: true },
  dropAddress: { type: String, required: true },
  pickupPincode: { type: String, required: true },
  dropPincode: { type: String, required: true },
  pickupZone: { type: String, default: '' },
  dropZone: { type: String, default: '' },
  package: {
    length: Number,
    breadth: Number,
    height: Number,
    actualWeight: Number,
    volumetricWeight: Number,
    billableWeight: Number,
  },
  business: {
    orderType: { type: String, enum: ['B2B', 'B2C'], required: true },
    paymentType: { type: String, enum: ['COD', 'Prepaid'], required: true },
  },
  pricing: {
    totalCharge: Number,
  },
  assignment: {
    assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  status: {
    type: String,
    enum: ['Created', 'Assigned', 'Picked Up', 'In Transit', 'Out for Delivery', 'Delivered', 'Failed', 'Rescheduled'],
    default: 'Created',
  },
  rescheduleDate: { type: Date, default: null },
}, { timestamps: true });

orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ 'assignment.assignedAgent': 1, status: 1 });

module.exports = mongoose.model('Order', orderSchema);
