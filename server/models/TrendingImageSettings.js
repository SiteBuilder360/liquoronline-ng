const mongoose = require('mongoose');

const trendingImageSettingsSchema = new mongoose.Schema({
  width: {
    type: Number,
    default: null
  },
  height: {
    type: Number,
    default: null
  },
  aspectRatio: {
    type: String,
    default: null
  },
  description: {
    type: String,
    default: null
  },
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

const TrendingImageSettings = mongoose.model('TrendingImageSettings', trendingImageSettingsSchema);

module.exports = TrendingImageSettings; 