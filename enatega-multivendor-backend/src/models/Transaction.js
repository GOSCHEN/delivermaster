const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  transactionId: { type: String, unique: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  rider: { type: mongoose.Schema.Types.ObjectId, ref: 'Rider' },
  store: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userType: { 
    type: String, 
    enum: ['RIDER', 'STORE', 'PLATFORM', 'USER'],
    required: true
  },
  type: { 
    type: String, 
    enum: ['CREDIT', 'DEBIT', 'WITHDRAW', 'REFUND'],
    required: true
  },
  amount: { type: Number, required: true },
  amountTransferred: { type: Number },
  status: { 
    type: String, 
    enum: ['PENDING', 'COMPLETED', 'FAILED'],
    default: 'COMPLETED'
  },
  description: { type: String },
  paymentMethod: { type: String },
  paymentReference: { type: String }
}, { timestamps: true });

// Generate transaction ID before saving
transactionSchema.pre('save', async function(next) {
  if (!this.transactionId) {
    const count = await mongoose.model('Transaction').countDocuments();
    this.transactionId = `TXN-${String(count + 1).padStart(8, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Transaction', transactionSchema);
