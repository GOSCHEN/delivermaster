const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const openingTimeSchema = new mongoose.Schema({
  day: { type: String, required: true },
  times: [{
    startTime: { type: [String] },
    endTime: { type: [String] }
  }]
});

const businessDetailsSchema = new mongoose.Schema({
  bankName: { type: String },
  accountNumber: { type: String },
  accountName: { type: String },
  accountCode: { type: String }
});

const restaurantSchema = new mongoose.Schema({
  unique_restaurant_id: { type: String, unique: true },
  orderId: { type: Number, default: 1 },
  orderPrefix: { type: String, default: 'ORD' },
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  image: { type: String },
  logo: { type: String },
  address: { type: String, required: true },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }
  },
  deliveryBounds: {
    type: { type: String, default: 'Polygon' },
    coordinates: { type: [[[Number]]], default: [[]] }
  },
  username: { type: String, unique: true },
  password: { type: String },
  deliveryTime: { type: Number, default: 30 },
  minimumOrder: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  salesTax: { type: Number, default: 0 },
  reviewData: {
    total: { type: Number, default: 0 },
    ratings: { type: Number, default: 0 },
    reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Review' }]
  },
  categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
  options: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Option' }],
  addons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Addon' }],
  zone: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isActive: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
  openingTimes: [openingTimeSchema],
  shopType: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopType' },
  cuisines: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Cuisine' }],
  phone: { type: String },
  notificationToken: { type: String },
  enableNotification: { type: Boolean, default: true },
  commissionRate: { type: Number, default: 10 },
  // Wallet
  totalWalletAmount: { type: Number, default: 0 },
  withdrawnWalletAmount: { type: Number, default: 0 },
  currentWalletAmount: { type: Number, default: 0 },
  bussinessDetails: businessDetailsSchema,
  // Stripe
  stripeDetailsSubmitted: { type: Boolean, default: false },
  // Delivery settings
  deliveryInfo: {
    deliveryEnabled: { type: Boolean, default: true },
    selfDelivery: { type: Boolean, default: false },
    deliveryFee: { type: Number, default: 0 },
    minDeliveryFee: { type: Number, default: 0 },
    deliveryRadius: { type: Number, default: 5 }
  }
}, { timestamps: true });

// Index for geospatial queries
restaurantSchema.index({ location: '2dsphere' });
restaurantSchema.index({ deliveryBounds: '2dsphere' });

// Generate unique ID and slug before saving
restaurantSchema.pre('save', async function(next) {
  if (!this.unique_restaurant_id) {
    const count = await mongoose.model('Restaurant').countDocuments();
    this.unique_restaurant_id = `REST-${String(count + 1).padStart(6, '0')}`;
  }
  
  if (!this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    // Ensure uniqueness
    const existing = await mongoose.model('Restaurant').findOne({ slug: this.slug, _id: { $ne: this._id } });
    if (existing) {
      this.slug = `${this.slug}-${Date.now()}`;
    }
  }
  
  if (this.isModified('password') && this.password) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  next();
});

restaurantSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Restaurant', restaurantSchema);
