const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const argon2 = require('argon2');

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
      
      // Set new password - hash it directly instead of relying on the pre-save hook
      const newPassword = 'admin123'; // You can change this to any password
      const hashedPassword = await argon2.hash(newPassword, {
        type: argon2.argon2id,
        memoryCost: 15 * 1024, // 15MB (expressed in KiB)
        timeCost: 3, // 3 iterations
        parallelism: 2 // 2 threads
      });
      
      // Update directly in the database to bypass any potential issues with pre-save hooks
      await Admin.findByIdAndUpdate(admin._id, {
        $set: {
          password: hashedPassword,
          isActive: true
        }
      });
      
      console.log('Admin password reset successfully!');
      console.log('New password:', newPassword);
      
      // Verify the password was set correctly
      const updatedAdmin = await Admin.findById(admin._id);
      const isMatch = await argon2.verify(updatedAdmin.password, newPassword);
      console.log('Password verification:', isMatch ? 'Success' : 'Failed');
      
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