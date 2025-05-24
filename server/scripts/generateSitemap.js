const { saveSitemap } = require('../utils/generateSitemap');
const Product = require('../models/Product');
const mongoose = require('mongoose');
require('dotenv').config({ path: '../.env' });

const runSitemapGeneration = async () => {
  try {
    console.log('🚀 Starting sitemap generation...');
    
    // Connect to MongoDB
    if (!mongoose.connection.readyState) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/liquoronline');
      console.log('📁 Connected to MongoDB');
    }
    
    // Fetch all products
    const products = await Product.find({ status: 'active' }).select('id name post_title');
    console.log(`📦 Found ${products.length} products`);
    
    // Generate and save sitemap
    const success = await saveSitemap(products);
    
    if (success) {
      console.log('✅ Sitemap generation completed successfully!');
    } else {
      console.log('❌ Sitemap generation failed!');
    }
    
  } catch (error) {
    console.error('❌ Error during sitemap generation:', error);
  } finally {
    // Close database connection
    if (mongoose.connection.readyState) {
      await mongoose.connection.close();
      console.log('📁 Disconnected from MongoDB');
    }
    process.exit(0);
  }
};

// Run the script
runSitemapGeneration(); 