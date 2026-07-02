const mongoose = require('mongoose');

const rateCardSchema = new mongoose.Schema({
  orderType: { type: String, enum: ['B2B', 'B2C'], required: true },
  intraZone: {
    baseWeight: { type: Number, required: true },
    basePrice: { type: Number, required: true },
    extraKgPrice: { type: Number, required: true },
  },
  interZone: {
    baseWeight: { type: Number, required: true },
    basePrice: { type: Number, required: true },
    extraKgPrice: { type: Number, required: true },
  },
  codCharge: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('RateCard', rateCardSchema);
