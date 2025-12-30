const mongoose = require('mongoose');

const withdrawRequestSchema = new mongoose.Schema({
  requestId: { type: String, unique: true },
  requestAmount: { type: Number, required: true },
  requestTime: { type: Date, default: Date.now },
  status: { 
    type: String, 
    enum: ['PENDING', 'APPROVED', 'REJECTED', 'TRANSFERRED'],
    default: 'PENDING'
  },
  rider: { type: mongoose.Schema.Types.ObjectId, ref: 'Rider' },
  store: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' },
  userType: { 
    type: String, 
    enum: ['RIDER', 'STORE'],
    required: true
  },
  processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  processedAt: { type: Date },
  remarks: { type: String }
}, { timestamps: true });

// Generate request ID before saving
withdrawRequestSchema.pre('save', async function(next) {
  if (!this.requestId) {
    const count = await mongoose.model('WithdrawRequest').countDocuments();
    this.requestId = `WR-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('WithdrawRequest', withdrawRequestSchema);
