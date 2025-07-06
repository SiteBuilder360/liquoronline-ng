const mongoose = require('mongoose');
const Admin = require('./Admin');
const User = require('./User');
const Product = require('./Product');
const EmailTemplate = require('./EmailTemplate');
const SiteCustomization = require('./SiteCustomization');
const CarouselTestimonial = require('./CarouselTestimonial');
const PopularCategory = require('./PopularCategory');
const ClientTestimonial = require('./ClientTestimonial');
const Brand = require('./Brand');
const LoginToken = require('./LoginToken');
const SalesRepresentative = require('./SalesRepresentative');
const NewsletterSubscriber = require('./NewsletterSubscriber');
const RecommendationImageSettings = require('./RecommendationImageSettings');
const TrendingImageSettings = require('./TrendingImageSettings');
const SEOSettings = require('./SEOSettings');

// Define schema for Category
const categorySchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    unique: true,
    trim: true
  }
}, { timestamps: true });

// Define schema for Country
const countrySchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    unique: true,
    trim: true
  }
}, { timestamps: true });

// Define schema for Varietal
const varietalSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    unique: true,
    trim: true
  }
}, { timestamps: true });

// Define schema for Type
const typeSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    unique: true,
    trim: true
  }
}, { timestamps: true });

// Create models
const Category = mongoose.model('Category', categorySchema);
const Country = mongoose.model('Country', countrySchema);
const Varietal = mongoose.model('Varietal', varietalSchema);
const Type = mongoose.model('Type', typeSchema);

// Export models
module.exports = {
  Admin,
  User,
  Product,
  Category,
  Brand, 
  Country,
  Varietal,
  Type,
  EmailTemplate,
  SiteCustomization,
  CarouselTestimonial,
  PopularCategory,
  ClientTestimonial,
  LoginToken,
  SalesRepresentative,
  NewsletterSubscriber,
  RecommendationImageSettings,
  TrendingImageSettings,
  SEOSettings
}; 