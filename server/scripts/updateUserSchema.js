const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

// Determine which .env file to use based on NODE_ENV
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.local';

// Load the appropriate environment file with explicit path
const result = dotenv.config({ path: path.resolve(__dirname, '..', envFile) });

// Fallback to default .env if specific file not found
if (result.error) {
  console.log(`Environment file ${envFile} not found, falling back to default .env`);
  dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
}

console.log('Environment file used:', envFile);
console.log('MongoDB URI:', process.env.MONGODB_URI);

const MONGODB_URI = process.env.MONGODB_URI;

const updateUserSchema = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Get the users collection
    const db = mongoose.connection.db;
    
    // Get information about all indexes
    const indexInfo = await db.collection('users').indexes();
    console.log('Current indexes:', JSON.stringify(indexInfo, null, 2));
    
    // Find username index
    const usernameIndex = indexInfo.find(index => 
      Object.keys(index.key).length === 1 && index.key.username === 1
    );
    
    if (usernameIndex) {
      console.log('Found username index:', usernameIndex.name);
      
      // Drop the username index
      await db.collection('users').dropIndex(usernameIndex.name);
      console.log('Successfully dropped username index');
    } else {
      console.log('No username index found, nothing to drop');
    }
    
    console.log('Schema update completed successfully');
  } catch (error) {
    console.error('Error updating schema:', error);
  } finally {
    // Close the connection
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

// Run the script
updateUserSchema(); 