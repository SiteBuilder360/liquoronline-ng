const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');
const { generateResetToken, sendPasswordResetEmail } = require('../services/adminEmailService');
const crypto = require('crypto');

// Generate a 6-digit numeric reset code
const generateResetCode = () => {
  return crypto.randomInt(100000, 999999).toString();
};

// Request password reset
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    console.log('Password reset requested for email:', email);

    // Find admin by email
    const admin = await Admin.findOne({ email });
    if (!admin) {
      console.log('Admin not found for email:', email);
      return res.status(404).json({ message: 'Admin not found with this email' });
    }

    // Generate 6-digit reset code
    const resetCode = generateResetCode();
    const resetCodeExpiry = Date.now() + 86400000; // 24 hours from now (increased from 1 hour)

    console.log('\n============== RESET CODE DETAILS ==============');
    console.log(`RESET CODE FOR ${email}: ${resetCode}`);
    console.log(`CODE EXPIRES: ${new Date(resetCodeExpiry)}`);
    console.log(`CURRENT TIME: ${new Date()}`);
    console.log('================================================\n');

    // Save reset code to admin
    admin.resetCode = resetCode;
    admin.resetCodeExpires = resetCodeExpiry;
    await admin.save();

    // Send reset email with code
    console.log(`About to send reset email with code to ${email}`);
    try {
      await sendPasswordResetEmail(email, resetCode);
      console.log('Reset email sent successfully to:', email);
    } catch (emailError) {
      console.error('Failed to send reset email:', emailError);
      // Continue since admin record is already updated
    }

    res.json({ message: 'Password reset code sent successfully' });
  } catch (error) {
    console.error('Password reset error:', error);
    res.status(500).json({ message: 'Error processing password reset request' });
  }
});

// Verify reset code
router.post('/verify-reset-code', async (req, res) => {
  try {
    const { email, code } = req.body;

    // Find admin with valid reset code
    const admin = await Admin.findOne({
      email,
      resetCode: code,
      resetCodeExpires: { $gt: Date.now() }
    });

    if (!admin) {
      return res.status(400).json({ message: 'Invalid or expired reset code' });
    }

    res.json({ message: 'Reset code verified successfully' });
  } catch (error) {
    console.error('Reset code verification error:', error);
    res.status(500).json({ message: 'Error verifying reset code' });
  }
});

// Reset password with code
router.post('/reset-password', async (req, res) => {
  try {
    console.log('\n========== RESET PASSWORD REQUEST ==========');
    console.log('Request body:', req.body);
    const { email, code, password } = req.body;

    console.log(`Email: ${email}`);
    console.log(`Reset code provided: ${code}`);
    console.log(`Password provided: ${password ? '********' : 'missing'}`);

    // Find admin with valid reset code
    const admin = await Admin.findOne({
      email
    });

    if (!admin) {
      console.log('ERROR: Admin not found for email:', email);
      console.log('==========================================\n');
      return res.status(400).json({ message: 'Invalid or expired reset code' });
    }

    console.log(`Admin found: ${admin.email}`);
    console.log(`Stored reset code: ${admin.resetCode}`);
    console.log(`Code expiration: ${new Date(admin.resetCodeExpires)}`);

    const currentTime = new Date();
    const isExpired = admin.resetCodeExpires ? new Date(admin.resetCodeExpires) < currentTime : true;
    const timeDiffMinutes = admin.resetCodeExpires ? 
      Math.round((admin.resetCodeExpires - currentTime) / 1000 / 60) : 'N/A';

    console.log(`Current time: ${currentTime}`);
    console.log(`Is code expired: ${isExpired}`);
    console.log(`Time until expiration: ${timeDiffMinutes} minutes`);
    
    console.log(`Code match check: ${code === admin.resetCode ? 'MATCH' : 'NO MATCH'}`);

    // Validate reset code
    if (!admin.resetCode || admin.resetCode !== code) {
      console.log('ERROR: Invalid reset code');
      console.log('==========================================\n');
      return res.status(400).json({ message: 'Invalid reset code' });
    }

    // Check if code has expired
    if (isExpired) {
      console.log('ERROR: Reset code has expired');
      console.log('==========================================\n');
      return res.status(400).json({ message: 'Reset code has expired' });
    }

    // Update password and clear reset code
    admin.password = password;
    admin.resetCode = null;
    admin.resetCodeExpires = null;
    
    try {
      await admin.save();
      console.log('SUCCESS: Password reset successful');
      console.log('==========================================\n');
      res.json({ message: 'Password reset successfully' });
    } catch (saveErr) {
      console.error('ERROR: Error saving admin:', saveErr);
      console.log('==========================================\n');
      res.status(500).json({ message: 'Error saving new password' });
    }
  } catch (error) {
    console.error('ERROR: Reset password error:', error);
    console.log('==========================================\n');
    res.status(500).json({ message: 'Error resetting password' });
  }
});

module.exports = router; 