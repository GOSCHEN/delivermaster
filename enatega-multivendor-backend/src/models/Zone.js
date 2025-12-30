const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  location: {
    type: { type: String, default: 'Polygon' },
    coordinates: { type: [[[Number]]], required: true }
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Index for geospatial queries
zoneSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Zone', zoneSchema);
