const mongoose = require('mongoose');
const Admin = require('./models/Admin');
require('dotenv').config();

async function resetAdminPassword() {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/liquor-online';
    console.log('Using MongoDB URI:', MONGODB_URI);
    
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find admin user
    const admin = await Admin.findOne({ email: 'admin@example.com' });
    
    if (admin) {
      console.log('Admin found, resetting password...');
      // Update password (the pre-save hook will hash it with argon2)
      admin.password = 'admin';
      await admin.save();
      console.log('Admin password reset to "admin" successfully!');
    } else {
      console.log('Admin not found. Creating a new admin user...');
      // Create new admin
      const newAdmin = new Admin({
        username: 'admin',
        email: 'admin@example.com',
        password: 'admin',
        isActive: true
      });
      await newAdmin.save();
      console.log('New admin created with username: admin, email: admin@example.com, password: admin');
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the function
resetAdminPassword(); 