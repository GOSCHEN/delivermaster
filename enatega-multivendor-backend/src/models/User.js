const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const addressSchema = new mongoose.Schema({
  label: { type: String, default: 'Home' },
  deliveryAddress: { type: String, required: true },
  details: { type: String },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }
  },
  selected: { type: Boolean, default: false }
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  unique_id: { type: String, unique: true },
  name: { type: String, required: true },
  email: { type: String, unique: true, sparse: true },
  phone: { type: String, unique: true, sparse: true },
  password: { type: String },
  plainPassword: { type: String },
  userType: { 
    type: String, 
    enum: ['default', 'admin', 'vendor', 'staff'],
    default: 'default'
  },
  isActive: { type: Boolean, default: true },
  isOrderNotification: { type: Boolean, default: true },
  isOfferNotification: { type: Boolean, default: true },
  emailIsVerified: { type: Boolean, default: false },
  phoneIsVerified: { type: Boolean, default: false },
  addresses: [addressSchema],
  notificationToken: { type: String },
  notificationTokenWeb: { type: String },
  favourite: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' }],
  image: { type: String },
  firstName: { type: String },
  lastName: { type: String },
  phoneNumber: { type: String },
  // For vendors
  restaurants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' }],
  // For staff
  permissions: [{ type: String }],
  // Social auth
  appleId: { type: String },
  googleId: { type: String },
  facebookId: { type: String },
  // OTP
  otp: { type: String },
  otpExpiry: { type: Date }
}, { timestamps: true });

// Index for geospatial queries
addressSchema.index({ 'location': '2dsphere' });

// Generate unique ID before saving
userSchema.pre('save', async function(next) {
  if (!this.unique_id) {
    const count = await mongoose.model('User').countDocuments();
    this.unique_id = `USR-${String(count + 1).padStart(6, '0')}`;
  }
  
  if (this.isModified('password') && this.password) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
