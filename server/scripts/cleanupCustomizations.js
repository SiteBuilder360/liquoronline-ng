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

async function cleanupCustomizations() {
  try {
    // Connect to the database
    await connectDB();
    
    console.log('Cleaning up SiteCustomization collection...');
    
    // 0. Drop the problematic 'key' index that's causing the duplicate key error
    try {
      console.log('Attempting to drop the problematic "key" index...');
      await mongoose.connection.db.collection('sitecustomizations').dropIndex('key_1');
      console.log('Successfully dropped the "key" index');
    } catch (indexError) {
      console.log('Could not drop index, may not exist or different name:', indexError.message);
    }
    
    // 1. Find records with null section values (problematic ones)
    const nullSections = await SiteCustomization.find({ section: null });
    if (nullSections.length > 0) {
      console.log(`Found ${nullSections.length} records with null section values`);
      await SiteCustomization.deleteMany({ section: null });
      console.log(`Deleted ${nullSections.length} records with null section values`);
    } else {
      console.log('No records with null section values found');
    }
    
    // Also check for and remove any documents that have a null 'key' field
    try {
      const result = await mongoose.connection.db.collection('sitecustomizations').deleteMany({ key: null });
      if (result.deletedCount > 0) {
        console.log(`Deleted ${result.deletedCount} documents with null 'key' values`);
      } else {
        console.log('No documents with null key values found');
      }
    } catch (keyError) {
      console.log('Error checking for null key values:', keyError.message);
    }
    
    // 2. Check for duplicate sections (should be unique)
    const allSections = await SiteCustomization.find().select('section');
    const sectionCounts = {};
    
    allSections.forEach(item => {
      if (item.section) {
        sectionCounts[item.section] = (sectionCounts[item.section] || 0) + 1;
      }
    });
    
    const duplicateSections = Object.entries(sectionCounts)
      .filter(([_, count]) => count > 1)
      .map(([section]) => section);
    
    if (duplicateSections.length > 0) {
      console.log(`Found duplicate records for sections: ${duplicateSections.join(', ')}`);
      
      // For each duplicate section, keep only the most recent one
      for (const section of duplicateSections) {
        const records = await SiteCustomization.find({ section }).sort({ updatedAt: -1 });
        const [keep, ...duplicates] = records;
        
        if (duplicates.length > 0) {
          const duplicateIds = duplicates.map(d => d._id);
          await SiteCustomization.deleteMany({ _id: { $in: duplicateIds } });
          console.log(`Kept the most recent record for section "${section}" and deleted ${duplicates.length} duplicates`);
        }
      }
    } else {
      console.log('No duplicate section records found');
    }
    
    // 3. Ensure each section in enum has a record (create default ones if needed)
    const validSections = ['logo', 'header', 'vintage_collections', 'fine_wines', 'special_deal', 'testimonial_background', 'feature_panels'];
    const existingSections = new Set(allSections.map(item => item.section).filter(Boolean));
    
    for (const section of validSections) {
      if (!existingSections.has(section)) {
        console.log(`Creating default record for missing section: ${section}`);
        await SiteCustomization.create({
          section,
          content: {},
          active: true
        });
      }
    }
    
    console.log('Cleanup completed successfully!');
  } catch (error) {
    console.error('Error during cleanup:', error);
  } finally {
    // Close the database connection
    mongoose.connection.close();
  }
}

// Run the cleanup function
cleanupCustomizations(); 