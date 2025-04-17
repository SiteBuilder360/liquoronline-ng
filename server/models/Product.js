const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  sku: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  post_title: String,
  post_excerpt: String,
  category: String,
  type: String,
  varietal: String,
  brand: String,
  country: String,
  region: String,
  price: {
    type: Number,
    required: true
  },
  cost_price: Number,
  regular_price: Number,
  image: String,
  images: String,
  description: String,
  isHot: {
    type: Boolean,
    default: false
  },
  isSpecial: {
    type: Boolean,
    default: false
  },
  isLimitedEdition: {
    type: Boolean,
    default: false
  },
  isRecommended: {
    type: Boolean,
    default: false
  },
  alcohol: String,
  size: String,
  weight: String,
  stock: {
    type: Number,
    default: 0
  },
  stock_status: {
    type: String,
    default: 'instock'
  },
  // Additional fields to store taxonomy data
  'tax:product_cat': String,
  'tax:type': String,
  'tax:wine_varietal': String,
  'tax:product_brand': String,
  'tax:Country': String,
  'tax:product_tag': String,
  'tax:product_visibility': String,
  'tax:product_type': String,
  // Attributes
  'attribute:pa_product-volume': String,
  'attribute:pa_product-count': String,
  'attribute:pa_color': String,
  // Additional properties
  visibility: {
    type: String,
    default: 'visible'
  },
  post_status: {
    type: String,
    default: 'publish'
  },
  comment_status: {
    type: String,
    default: 'open'
  },
  purchase_note: String,
  tax_status: String,
  sold_individually: String,
  backorders: String
}, {
  timestamps: true, // Adds createdAt and updatedAt fields
  strict: false // Allows for additional fields not specified in the schema
});

// Index for faster queries
productSchema.index({ id: 1 });
productSchema.index({ sku: 1 });
productSchema.index({ name: 'text', description: 'text', brand: 'text', category: 'text' });

const Product = mongoose.model('Product', productSchema);

module.exports = Product; 