/**
 * Script to update product status fields in MongoDB
 * 
 * This script updates all products in the database to ensure they have the following fields:
 * - isHot
 * - isLimitedEdition 
 * - isRecommended
 * - isSpecial
 * - isTrending
 */

const mongoose = require('mongoose');
const { Product } = require('../models');
const config = require('../config/db');
const readline = require('readline');

// MongoDB Connection
async function connectToDatabase() {
  try {
    await mongoose.connect(config.url);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
}

async function updateProductStatusFields() {
  try {
    console.log('Starting product status fields update...');
    
    // Find all products
    const products = await Product.find({});
    console.log(`Found ${products.length} products in the database`);
    
    let updatedCount = 0;
    
    // Status fields to update if they don't exist
    const statusFields = [
      'isHot',
      'isLimitedEdition',
      'isRecommended',
      'isSpecial',
      'isTrending'
    ];
    
    // Update each product
    for (const product of products) {
      let needsUpdate = false;
      
      // Check each status field
      statusFields.forEach(field => {
        if (product[field] === undefined) {
          product[field] = false;
          needsUpdate = true;
        }
      });
      
      // Only save if we need to update
      if (needsUpdate) {
        await product.save();
        updatedCount++;
        process.stdout.write(`\rUpdated ${updatedCount} products...`);
      }
    }
    
    console.log(`\nCompleted! Updated ${updatedCount} products.`);
    return { success: true, updatedCount };
  } catch (err) {
    console.error('Error updating product status fields:', err);
    return { success: false, error: err.message };
  }
}

// Ask for confirmation before updating
function askForConfirmation() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise(resolve => {
    rl.question('This will update all products to add missing status fields. Continue? (y/n) ', answer => {
      rl.close();
      resolve(answer.toLowerCase() === 'y');
    });
  });
}

// Execute the function if this script is run directly
if (require.main === module) {
  (async () => {
    await connectToDatabase();
    
    const confirmed = await askForConfirmation();
    if (!confirmed) {
      console.log('Operation cancelled.');
      await mongoose.connection.close();
      return;
    }
    
    const result = await updateProductStatusFields();
    
    // Close MongoDB connection
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
    
    if (result.success) {
      console.log('Script completed successfully!');
    } else {
      console.error('Script failed:', result.error);
      process.exit(1);
    }
  })();
}

module.exports = { updateProductStatusFields }; 