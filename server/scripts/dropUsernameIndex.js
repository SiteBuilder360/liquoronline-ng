const mongoose = require('mongoose');
require('dotenv').config();

// MongoDB connection string
const mongoURI = process.env.MONGODB_URI;

// Connect to MongoDB and run the dropping index function
mongoose.connect(mongoURI)
  .then(async () => {
    console.log('Connected to MongoDB');
    try {
      // Get a reference to the User collection
      const db = mongoose.connection.db;
      const usersCollection = db.collection('users');
      
      console.log('Attempting to drop username unique index...');
      
      // Drop the index
      await usersCollection.dropIndex('username_1');
      
      console.log('Successfully dropped username unique index');
    } catch (error) {
      console.error('Error dropping index:', error);
      
      // If the error is that the index doesn't exist, that's actually fine
      if (error.codeName === 'IndexNotFound') {
        console.log('Index already removed or does not exist');
      }
      
      process.exit(error.codeName === 'IndexNotFound' ? 0 : 1);
    } finally {
      mongoose.disconnect();
      console.log('Disconnected from MongoDB');
    }
  })
  .catch(err => {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  }); 