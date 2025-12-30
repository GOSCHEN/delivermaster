const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const licenseDetailsSchema = new mongoose.Schema({
  number: { type: String },
  expiryDate: { type: Date },
  image: { type: String }
});

const vehicleDetailsSchema = new mongoose.Schema({
  number: { type: String },
  type: { type: String },
  image: { type: String }
});

const businessDetailsSchema = new mongoose.Schema({
  bankName: { type: String },
  accountNumber: { type: String },
  accountName: { type: String },
  accountCode: { type: String }
});

const workScheduleSlotSchema = new mongoose.Schema({
  startTime: { type: String },
  endTime: { type: String }
});

const dayScheduleSchema = new mongoose.Schema({
  day: { type: String },
  enabled: { type: Boolean, default: false },
  slots: [workScheduleSlotSchema]
});

const riderSchema = new mongoose.Schema({
  unique_id: { type: String, unique: true },
  name: { type: String, required: true },
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  phone: { type: String },
  email: { type: String },
  image: { type: String },
  available: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  vehicleType: { 
    type: String, 
    enum: ['BIKE', 'CAR', 'MOTORCYCLE', 'BICYCLE', 'SCOOTER'],
    default: 'MOTORCYCLE'
  },
  zone: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }
  },
  currentOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  // Wallet
  totalWalletAmount: { type: Number, default: 0 },
  withdrawnWalletAmount: { type: Number, default: 0 },
  currentWalletAmount: { type: Number, default: 0 },
  // Details
  licenseDetails: licenseDetailsSchema,
  vehicleDetails: vehicleDetailsSchema,
  bussinessDetails: businessDetailsSchema,
  // Work schedule
  workSchedule: [dayScheduleSchema],
  timeZone: { type: String, default: 'UTC' },
  // Notification
  notificationToken: { type: String },
  // Stats
  totalOrders: { type: Number, default: 0 },
  completedOrders: { type: Number, default: 0 },
  cancelledOrders: { type: Number, default: 0 },
  rating: { type: Number, default: 5 }
}, { timestamps: true });

// Index for geospatial queries
riderSchema.index({ location: '2dsphere' });

// Generate unique ID before saving
riderSchema.pre('save', async function(next) {
  if (!this.unique_id) {
    const count = await mongoose.model('Rider').countDocuments();
    this.unique_id = `RDR-${String(count + 1).padStart(6, '0')}`;
  }
  
  if (this.isModified('password') && this.password) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  next();
});

riderSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Rider', riderSchema);
