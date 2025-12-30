const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food' },
  description: { type: String },
  image: { type: String },
  quantity: { type: Number, required: true, default: 1 },
  variation: {
    _id: { type: mongoose.Schema.Types.ObjectId },
    title: { type: String },
    price: { type: Number },
    discounted: { type: Number }
  },
  addons: [{
    _id: { type: mongoose.Schema.Types.ObjectId },
    title: { type: String },
    description: { type: String },
    quantityMinimum: { type: Number },
    quantityMaximum: { type: Number },
    options: [{
      _id: { type: mongoose.Schema.Types.ObjectId },
      title: { type: String },
      description: { type: String },
      price: { type: Number }
    }]
  }],
  specialInstructions: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const deliveryAddressSchema = new mongoose.Schema({
  label: { type: String },
  deliveryAddress: { type: String, required: true },
  details: { type: String },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }
  }
});

const orderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rider: { type: mongoose.Schema.Types.ObjectId, ref: 'Rider' },
  deliveryAddress: deliveryAddressSchema,
  items: [orderItemSchema],
  paymentMethod: { 
    type: String, 
    enum: ['COD', 'STRIPE', 'PAYPAL', 'CARD'],
    default: 'COD'
  },
  paymentStatus: {
    type: String,
    enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'],
    default: 'PENDING'
  },
  paidAmount: { type: Number, default: 0 },
  orderAmount: { type: Number, required: true },
  deliveryCharges: { type: Number, default: 0 },
  tipping: { type: Number, default: 0 },
  taxationAmount: { type: Number, default: 0 },
  orderStatus: {
    type: String,
    enum: ['PENDING', 'ACCEPTED', 'ASSIGNED', 'PICKED', 'DELIVERED', 'CANCELLED'],
    default: 'PENDING'
  },
  status: { type: String, default: 'ACTIVE' },
  reason: { type: String },
  isActive: { type: Boolean, default: true },
  isPickedUp: { type: Boolean, default: false },
  isRinged: { type: Boolean, default: false },
  orderDate: { type: Date, default: Date.now },
  expectedTime: { type: Date },
  preparationTime: { type: String },
  completionTime: { type: Date },
  instructions: { type: String },
  couponCode: { type: String },
  // Timestamps for order lifecycle
  acceptedAt: { type: Date },
  assignedAt: { type: Date },
  pickedAt: { type: Date },
  deliveredAt: { type: Date },
  cancelledAt: { type: Date },
  // Review
  review: { type: mongoose.Schema.Types.ObjectId, ref: 'Review' },
  // Chat messages
  chat: [{
    message: { type: String },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
  }],
  // Stripe payment intent
  paymentIntentId: { type: String },
  // Commission and earnings
  commissionRate: { type: Number },
  platformEarnings: { type: Number, default: 0 },
  storeEarnings: { type: Number, default: 0 },
  riderEarnings: { type: Number, default: 0 }
}, { timestamps: true });

// Index for geospatial queries
orderSchema.index({ 'deliveryAddress.location': '2dsphere' });

// Generate order ID before saving
orderSchema.pre('save', async function(next) {
  if (!this.orderId) {
    const restaurant = await mongoose.model('Restaurant').findById(this.restaurant);
    if (restaurant) {
      const prefix = restaurant.orderPrefix || 'ORD';
      const orderNum = restaurant.orderId || 1;
      this.orderId = `${prefix}-${String(orderNum).padStart(6, '0')}`;
      // Increment restaurant order counter
      await mongoose.model('Restaurant').findByIdAndUpdate(this.restaurant, { $inc: { orderId: 1 } });
    } else {
      const count = await mongoose.model('Order').countDocuments();
      this.orderId = `ORD-${String(count + 1).padStart(6, '0')}`;
    }
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
