const mongoose = require('mongoose');

const recommendationImageSettingsSchema = new mongoose.Schema({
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

const RecommendationImageSettings = mongoose.model('RecommendationImageSettings', recommendationImageSettingsSchema);

module.exports = RecommendationImageSettings; 