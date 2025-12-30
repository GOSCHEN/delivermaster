const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String },
  discount: { type: Number, required: true },
  discountType: { 
    type: String, 
    enum: ['PERCENTAGE', 'FIXED'],
    default: 'PERCENTAGE'
  },
  minimumOrder: { type: Number, default: 0 },
  maximumDiscount: { type: Number },
  usageLimit: { type: Number },
  usedCount: { type: Number, default: 0 },
  startDate: { type: Date },
  endDate: { type: Date },
  restaurants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' }],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Coupon', couponSchema);
