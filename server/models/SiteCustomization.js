const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const siteCustomizationSchema = new mongoose.Schema({
  section: {
    type: String,
    required: true,
    unique: true,
    enum: ['logo', 'header', 'banner', 'vintage_collections', 'fine_wines', 'special_deal', 'testimonial_background', 'feature_panels', 'newsletter', 'contact_details', 'email_logo', 'product_image_settings']
  },
  content: {
    type: Schema.Types.Mixed,
    default: {}
  },
  imageSizeRequirements: {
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
    }
  },
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

const SiteCustomization = mongoose.model('SiteCustomization', siteCustomizationSchema);

module.exports = SiteCustomization; 