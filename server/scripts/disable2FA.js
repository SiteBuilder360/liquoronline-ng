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
      console.log('Current 2FA status:');
      console.log('- 2FA Enabled:', admin.twoFactorEnabled);
      console.log('- 2FA Verified:', admin.twoFactorVerified);
      console.log('- 2FA Method:', admin.twoFactorMethod);
      console.log('- TOTP Enabled:', admin.totpEnabled);
      
      // Disable 2FA
      admin.twoFactorEnabled = false;
      admin.twoFactorVerified = false;
      admin.twoFactorMethod = null;
      admin.twoFactorCode = null;
      admin.twoFactorCodeExpires = null;
      admin.totpEnabled = false;
      admin.totpSecret = null;
      
      // Save changes
      await admin.save();
      
      console.log('\n2FA has been disabled for admin account');
      console.log('You should now be able to log in with just your username and password');
      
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