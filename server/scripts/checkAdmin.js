const mongoose = require('mongoose');
const Admin = require('../models/Admin');

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/liquor-online';

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    
    try {
      // Find admin by email
      const admin = await Admin.findOne({ email: 'sameerh64h@gmail.com' });
      
      if (!admin) {
        console.log('Admin with email sameerh64h@gmail.com not found');
        return;
      }
      
      console.log('Found admin:', admin.username);
      console.log('Email:', admin.email);
      console.log('Role:', admin.role);
      console.log('Is Active:', admin.isActive);
      console.log('Last Login:', admin.lastLogin);
      
    } catch (error) {
      console.error('Error:', error);
    } finally {
      // Disconnect from MongoDB
      mongoose.connection.close();
      console.log('Disconnected from MongoDB');
    }
  })
  .catch(err => {
    console.error('Error connecting to MongoDB:', err);
  }); 