const mongoose = require('mongoose');

const cuisineSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  image: { type: String },
  shopType: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopType' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Cuisine', cuisineSchema);
