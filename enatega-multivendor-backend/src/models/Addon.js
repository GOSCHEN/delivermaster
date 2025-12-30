const mongoose = require('mongoose');

const addonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  options: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Option' }],
  quantityMinimum: { type: Number, default: 0 },
  quantityMaximum: { type: Number, default: 1 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Addon', addonSchema);
