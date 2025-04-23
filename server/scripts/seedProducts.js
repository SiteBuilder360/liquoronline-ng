/**
 * Seed Products Script
 * 
 * This script imports the products from client/src/data/products.js
 * and inserts them into the MongoDB database.
 */
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const connectDB = require('../config/db');
const Product = require('../models/Product');

async function seedProducts() {
  try {
    // Connect to MongoDB
    await connectDB();
    console.log('Connected to MongoDB');

    // Check if there are existing products
    const existingProductCount = await Product.countDocuments();
    console.log(`Found ${existingProductCount} existing products in the database`);

    if (existingProductCount > 0) {
      // Ask for confirmation to overwrite
      console.log('Warning: This will replace all existing products in the database.');
      console.log('Continue? (yes/no)');
      
      // In a script without interactive input, we'll just proceed
      console.log('Auto-proceeding with import...');
      
      // Clear existing products
      await Product.deleteMany({});
      console.log('Cleared existing products from the database');
    }

    // Import the raw products from the client data file
    // Since we can't directly import ES modules in CommonJS, we'll read and parse the file
    const productsFilePath = path.join(__dirname, '../../client/src/data/products.js');
    
    if (!fs.existsSync(productsFilePath)) {
      throw new Error(`Products file not found at: ${productsFilePath}`);
    }
    
    const fileContent = fs.readFileSync(productsFilePath, 'utf8');
    
    // Extract the products array from the file content
    // Find the rawProducts array definition
    const productsMatch = fileContent.match(/const\s+rawProducts\s*=\s*\[([\s\S]*?)];/);
    
    if (!productsMatch) {
      throw new Error('Could not find rawProducts array in the file');
    }
    
    // Wrap the array in square brackets and convert to JSON
    const productsArrayString = `[${productsMatch[1]}]`;
    
    // Replace any ES6 template literals or comments to make it valid JSON
    const cleanedString = productsArrayString
      .replace(/`([^`]*)`/g, '"$1"')  // Replace template literals
      .replace(/\/\/.*$/gm, '')       // Remove single-line comments
      .replace(/\/\*[\s\S]*?\*\//g, ''); // Remove multi-line comments
    
    // Parse the products
    let products;
    try {
      // Use eval in this controlled environment to parse the JS array
      // eslint-disable-next-line no-eval
      products = eval(cleanedString);
    } catch (error) {
      console.error('Error parsing products:', error);
      throw new Error('Failed to parse products from file');
    }
    
    console.log(`Found ${products.length} products to import`);
    
    // Insert products into the database
    const result = await Product.insertMany(products);
    
    console.log(`Successfully imported ${result.length} products to MongoDB`);
    
  } catch (error) {
    console.error('Error seeding products:', error);
  } finally {
    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the seed function
seedProducts(); 