const mongoose = require('mongoose');

const trackingHistorySchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  status: { type: String, required: true },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  timestamp: { type: Date, default: Date.now },
});

trackingHistorySchema.index({ orderId: 1, timestamp: -1 });
trackingHistorySchema.index({ actor: 1, timestamp: -1 });

module.exports = mongoose.model('TrackingHistory', trackingHistorySchema);
