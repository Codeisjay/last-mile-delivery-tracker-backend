const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema({
  zoneName: { type: String, required: true, unique: true, trim: true },
  pincodes: { type: [String], required: true },
}, { timestamps: true });

zoneSchema.index({ pincodes: 1 });

module.exports = mongoose.model('Zone', zoneSchema);
