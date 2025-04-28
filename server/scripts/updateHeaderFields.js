const mongoose = require('mongoose');
const { SiteCustomization } = require('../models');
require('dotenv').config();

async function connectDB() {
  try {
    const dbURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/liquor-online';
    console.log('Connecting to MongoDB at:', dbURI);
    
    await mongoose.connect(dbURI);
    console.log('Connected to MongoDB successfully');
    return mongoose.connection;
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    process.exit(1);
  }
}

async function updateHeaderFields() {
  try {
    // Connect to the database
    await connectDB();
    
    console.log('Looking for header customization...');
    
    // Find the header customization
    const header = await SiteCustomization.findOne({ section: 'header' });
    
    if (!header) {
      console.log('No header customization found. Creating default one...');
      
      // Create default header record
      const newHeader = new SiteCustomization({
        section: 'header',
        content: {
          leftContent: 'GROW YOUR SALES ONLINE! START SELLING LIQUOR ON YOUR OWN WEBSITE TODAY',
          rightTextBefore: 'PRICES AND OTHER OPTIONS ARE AVAILABLE AT',
          rightLinkText: 'LIQUORONLINE.CA/PRICING',
          rightLinkURL: 'https://liquoronline.ca/pricing/'
        },
        active: true
      });
      
      await newHeader.save();
      console.log('Created default header customization:', newHeader);
    } else {
      console.log('Found existing header customization:', header);
      
      // Make sure the new fields exist
      if (!header.content) {
        header.content = {};
      }
      
      // Set default values for any missing fields
      if (!header.content.leftContent) {
        header.content.leftContent = header.content.leftContent || 'GROW YOUR SALES ONLINE! START SELLING LIQUOR ON YOUR OWN WEBSITE TODAY';
      }
      
      // Ensure right content fields exist with defaults
      header.content.rightTextBefore = header.content.rightTextBefore || 'PRICES AND OTHER OPTIONS ARE AVAILABLE AT';
      header.content.rightLinkText = header.content.rightLinkText || 'LIQUORONLINE.CA/PRICING';
      header.content.rightLinkURL = header.content.rightLinkURL || 'https://liquoronline.ca/pricing/';
      
      // Save the updated header
      await header.save();
      console.log('Updated header customization with new fields:', header);
    }
    
    console.log('Database migration complete!');
  } catch (error) {
    console.error('Error updating header fields:', error);
  } finally {
    // Close the database connection
    mongoose.connection.close();
  }
}

// Run the migration
updateHeaderFields(); 