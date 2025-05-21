/**
 * Script to promote the first existing admin to superadmin
 * 
 * This script updates the first admin in the database to have the role 'superadmin'
 * Run this script when you want to designate an admin as the superadmin
 */

const mongoose = require('mongoose');
const Admin = require('../models/Admin');
require('dotenv').config();

// Connect to the database and update admin
async function makeAdminSuperAdmin() {
  try {
    // Get MongoDB URI from environment variables or use a default
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/liquor-online';
    console.log(`Using MongoDB URI: ${MONGODB_URI.replace(/\/\/([^:]+):[^@]+@/, '//***:***@')}`); // Hide credentials in logs
    
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find the first admin
    const admin = await Admin.findOne({});

    if (!admin) {
      console.log('No admin found in the database. Please create an admin first.');
      return;
    }

    console.log(`Found admin: ${admin.username} (${admin.email})`);
    console.log(`Current role: ${admin.role || 'Not set'}`);

    // Update the admin to have the role 'superadmin'
    admin.role = 'superadmin';
    await admin.save();

    console.log(`Successfully updated admin '${admin.username}' (${admin.email}) to superadmin role!`);
  } catch (error) {
    console.error('Error updating admin to superadmin:', error);
  } finally {
    // Disconnect
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the function
makeAdminSuperAdmin(); 