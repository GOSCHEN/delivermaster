const mongoose = require('mongoose');

const tippingSchema = new mongoose.Schema({
  tipVariations: [{ type: Number }],
  enabled: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Tipping', tippingSchema);
