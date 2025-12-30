const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  description: { type: String },
  comments: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Update restaurant review data after saving
reviewSchema.post('save', async function() {
  const Restaurant = mongoose.model('Restaurant');
  const reviews = await mongoose.model('Review').find({ restaurant: this.restaurant, isActive: true });
  const total = reviews.length;
  const ratings = total > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0;
  
  await Restaurant.findByIdAndUpdate(this.restaurant, {
    'reviewData.total': total,
    'reviewData.ratings': Math.round(ratings * 10) / 10,
    $addToSet: { 'reviewData.reviews': this._id }
  });
});

module.exports = mongoose.model('Review', reviewSchema);
