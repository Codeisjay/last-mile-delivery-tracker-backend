const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Customer', 'Delivery Agent', 'Admin'], default: 'Customer' },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  currentLocation: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] },
  },
  available: { type: Boolean, default: true },
}, { timestamps: true });

userSchema.index({ currentLocation: '2dsphere' });
module.exports = mongoose.model('User', userSchema);
