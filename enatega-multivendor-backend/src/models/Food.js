const mongoose = require('mongoose');

const variationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  price: { type: Number, required: true },
  discounted: { type: Number, default: 0 },
  addons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Addon' }]
});

const foodSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  image: { type: String },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  variations: [variationSchema],
  isActive: { type: Boolean, default: true },
  isOutOfStock: { type: Boolean, default: false },
  order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Food', foodSchema);
