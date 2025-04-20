const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { sendPasswordResetEmail } = require('../services/adminEmailService');
const { authenticateAdmin } = require('../middleware/auth');

// Generate a 6-digit numeric code
const generateResetCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// @route   POST /api/admin/forgot-password
// @desc    Request password reset
// @access  Public
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    console.log('Password reset requested for email:', email);

    const admin = await Admin.findOne({ email });
    if (!admin) {
      console.log('Admin not found for email:', email);
      return res.status(404).json({ msg: 'Admin not found' });
    }

    // Generate reset code and set expiration
    const resetCode = generateResetCode();
    // Set expiration to 24 hours from now to give users more time
    const resetCodeExpires = new Date();
    resetCodeExpires.setHours(resetCodeExpires.getHours() + 24);

    console.log('\n============== RESET CODE DETAILS ==============');
    console.log(`RESET CODE FOR ${email}: ${resetCode}`);
    console.log(`CODE EXPIRES: ${resetCodeExpires}`);
    console.log(`CURRENT TIME: ${new Date()}`);
    console.log('================================================\n');

    admin.resetCode = resetCode;
    admin.resetCodeExpires = resetCodeExpires;
    await admin.save();

    // Send reset email
    await sendPasswordResetEmail(admin.email, resetCode);
    console.log('Reset email sent successfully to:', email);

    res.json({ msg: 'Reset code sent to email' });
  } catch (err) {
    console.error('Error in forgot-password route:', err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST /api/admin/reset-password
// @desc    Reset password with code
// @access  Public
router.post('/reset-password', async (req, res) => {
  try {
    console.log('\n========== RESET PASSWORD REQUEST ==========');
    console.log('Request body:', req.body);
    const { email, code, newPassword } = req.body;

    console.log(`Email: ${email}`);
    console.log(`Reset code provided: ${code}`);
    console.log(`Password provided: ${newPassword ? '********' : 'missing'}`);

    const admin = await Admin.findOne({ email });
    if (!admin) {
      console.log('ERROR: Admin not found for email:', email);
      console.log('==========================================\n');
      return res.status(404).json({ msg: 'Admin not found' });
    }

    console.log(`Admin found: ${admin.email}`);
    console.log(`Stored reset code: ${admin.resetCode}`);
    console.log(`Code expiration: ${admin.resetCodeExpires}`);

    const currentTime = new Date();
    const isExpired = admin.resetCodeExpires ? admin.resetCodeExpires < currentTime : true;
    const timeDiffMinutes = admin.resetCodeExpires ? 
      Math.round((admin.resetCodeExpires - currentTime) / 1000 / 60) : 'N/A';

    console.log(`Current time: ${currentTime}`);
    console.log(`Is code expired: ${isExpired}`);
    console.log(`Time until expiration: ${timeDiffMinutes} minutes`);
    
    console.log(`Code match check: ${code === admin.resetCode ? 'MATCH' : 'NO MATCH'}`);

    // Check if code matches
    if (!admin.resetCode || admin.resetCode !== code) {
      console.log('ERROR: Invalid reset code');
      console.log('==========================================\n');
      return res.status(400).json({ msg: 'Invalid reset code' });
    }

    // Check if code has expired
    if (isExpired) {
      console.log('ERROR: Reset code has expired');
      console.log('==========================================\n');
      return res.status(400).json({ msg: 'Reset code has expired' });
    }

    // Update password and clear reset code
    admin.password = newPassword;
    admin.resetCode = null;
    admin.resetCodeExpires = null;
    
    try {
      await admin.save();
      console.log('SUCCESS: Password reset successful');
      console.log('==========================================\n');
      res.json({ msg: 'Password reset successful' });
    } catch (saveErr) {
      console.error('ERROR: Error saving admin:', saveErr);
      console.log('==========================================\n');
      res.status(500).json({ msg: 'Error saving new password' });
    }
  } catch (err) {
    console.error('ERROR: Reset password error:', err.message);
    console.log('==========================================\n');
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   PUT /api/admin/settings
// @desc    Update admin settings
// @access  Private
router.put('/settings', authenticateAdmin, async (req, res) => {
  try {
    const { username, email, currentPassword, newPassword } = req.body;
    const admin = await Admin.findById(req.admin.id);

    if (!admin) {
      return res.status(404).json({ msg: 'Admin not found' });
    }

    // Verify current password
    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Current password is incorrect' });
    }

    // Update fields
    if (username) admin.username = username;
    if (email) admin.email = email;
    if (newPassword) admin.password = newPassword;

    await admin.save();

    res.json({ msg: 'Settings updated successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router; 