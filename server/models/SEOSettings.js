const mongoose = require('mongoose');

const seoSettingsSchema = new mongoose.Schema({
  indexingEnabled: {
    type: Boolean,
    default: false, // Client requirement: disable by default
    required: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  }
}, { timestamps: true });

// Ensure only one SEO settings document exists
seoSettingsSchema.index({}, { unique: true });

const SEOSettings = mongoose.model('SEOSettings', seoSettingsSchema);

module.exports = SEOSettings; 