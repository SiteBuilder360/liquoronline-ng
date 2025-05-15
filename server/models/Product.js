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
  isTrending: {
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

// Pre-save hook to ensure stock values are consistent
productSchema.pre('save', function(next) {
  // If stock_quantity is defined but stock is not, use stock_quantity for stock
  if (this.stock_quantity !== undefined && this.stock === undefined) {
    this.stock = this.stock_quantity;
  }
  // Always sync stock_quantity to match stock for backward compatibility
  else if (this.stock !== undefined) {
    this.stock_quantity = this.stock;
  }
  next();
});

// Index for faster queries - removed duplicate id and sku indexes
// Mongoose already creates indexes for fields marked as unique
productSchema.index({ name: 'text', description: 'text', brand: 'text', category: 'text' });

const Product = mongoose.model('Product', productSchema);

module.exports = Product; 