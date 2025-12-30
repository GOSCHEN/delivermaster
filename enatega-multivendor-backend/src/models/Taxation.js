const mongoose = require('mongoose');

const taxationSchema = new mongoose.Schema({
  taxationCharges: { type: Number, required: true },
  enabled: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Taxation', taxationSchema);
