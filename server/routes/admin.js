const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { sendPasswordResetEmail, sendTwoFactorVerificationEmail } = require('../services/adminEmailService');
const { authenticateAdmin } = require('../middleware/auth');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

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
    const { email, code, password, newPassword } = req.body;
    
    // Support both password and newPassword fields for backward compatibility
    const passwordToSet = newPassword || password;

    console.log(`Email: ${email}`);
    console.log(`Reset code provided: ${code}`);
    console.log(`Password provided: ${passwordToSet ? '********' : 'missing'}`);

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

    if (!passwordToSet) {
      console.log('ERROR: No password provided');
      console.log('==========================================\n');
      return res.status(400).json({ msg: 'Password is required' });
    }

    // Update password and clear reset code
    admin.password = passwordToSet;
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

// @route   POST /api/admin/2fa/enable
// @desc    Enable 2FA for an admin account
// @access  Private
router.post('/2fa/enable', authenticateAdmin, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id);
    
    if (!admin) {
      console.log(`Admin not found with ID: ${req.admin.id}`);
      return res.status(404).json({ msg: 'Admin not found' });
    }
    
    console.log(`Setting up 2FA for admin: ${admin.email}`);
    
    // Generate 2FA verification code
    const verificationCode = generateResetCode();
    const verificationExpires = new Date();
    verificationExpires.setMinutes(verificationExpires.getMinutes() + 10); // 10 minutes expiry
    
    console.log(`Generated verification code: ${verificationCode}, expires: ${verificationExpires}`);
    
    // Save to admin record
    admin.twoFactorCode = verificationCode;
    admin.twoFactorCodeExpires = verificationExpires;
    admin.twoFactorEnabled = true;
    admin.twoFactorVerified = false; // Will be set to true after verification
    admin.twoFactorMethod = 'email';
    
    await admin.save();
    console.log(`Admin saved with 2FA code: ${admin.twoFactorCode}`);
    
    // Send verification email
    await sendTwoFactorVerificationEmail(admin.email, verificationCode);
    console.log(`Verification email sent to: ${admin.email}`);
    
    res.json({ 
      msg: 'Verification code sent to your email. Please verify to complete 2FA setup.',
      email: admin.email
    });
  } catch (err) {
    console.error('Error enabling 2FA:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   POST /api/admin/2fa/verify
// @desc    Verify 2FA code to complete setup or login
// @access  Public
router.post('/2fa/verify', async (req, res) => {
  try {
    const { email, code, setupMode } = req.body;
    
    if (!email) {
      return res.status(400).json({ msg: 'Email is required for verification' });
    }
    
    console.log(`Verifying 2FA code for email: ${email}, setup mode: ${setupMode}, code: ${code}`);
    
    const admin = await Admin.findOne({ email });
    if (!admin) {
      console.log(`Admin not found for email: ${email}`);
      return res.status(404).json({ msg: 'Admin not found' });
    }
    
    console.log(`Admin found: ${admin.email}, 2FA enabled: ${admin.twoFactorEnabled}, code stored: ${admin.twoFactorCode}`);
    
    // For setup mode, we don't need to check if 2FA is already enabled and verified
    if (!setupMode && !admin.twoFactorEnabled) {
      return res.status(400).json({ msg: '2FA is not enabled for this account' });
    }
    
    // Check if code matches
    if (!admin.twoFactorCode || admin.twoFactorCode !== code) {
      console.log(`Invalid code provided: ${code}, expected: ${admin.twoFactorCode}`);
      return res.status(400).json({ 
        success: false,
        msg: 'Invalid verification code. Please check the email and enter the exact 6-digit code we sent.' 
      });
    }
    
    // Check if code has expired
    const currentTime = new Date();
    if (admin.twoFactorCodeExpires < currentTime) {
      console.log(`Code expired. Expiry: ${admin.twoFactorCodeExpires}, Current: ${currentTime}`);
      return res.status(400).json({ 
        success: false,
        msg: 'Verification code has expired. Please request a new code to continue.' 
      });
    }
    
    // If in setup mode, mark as verified
    if (setupMode) {
      admin.twoFactorVerified = true;
      admin.twoFactorCode = null;
      admin.twoFactorCodeExpires = null;
      await admin.save();
      
      console.log(`2FA setup complete for ${admin.email}`);
      return res.json({ 
        msg: '2FA has been successfully enabled for your account',
        twoFactorEnabled: true,
        twoFactorVerified: true
      });
    }
    
    // For login verification, generate JWT token
    const token = jwt.sign(
      { id: admin._id, username: admin.username },
      require('../middleware/auth').JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    // Clear the verification code
    admin.twoFactorCode = null;
    admin.twoFactorCodeExpires = null;
    admin.lastLogin = new Date();
    await admin.save();
    
    // Set cookie
    res.cookie('adminToken', token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production'
    });
    
    // Return success with role information
    res.json({
      success: true,
      message: 'Login successful',
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        lastLogin: admin.lastLogin,
        role: admin.role // Include role in response
      }
    });
  } catch (err) {
    console.error('Error verifying 2FA:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   POST /api/admin/2fa/disable
// @desc    Disable 2FA for an admin account
// @access  Private
router.post('/2fa/disable', authenticateAdmin, async (req, res) => {
  try {
    const { password } = req.body;
    
    const admin = await Admin.findById(req.admin.id);
    if (!admin) {
      return res.status(404).json({ msg: 'Admin not found' });
    }
    
    // Verify password
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Password is incorrect' });
    }
    
    // Disable 2FA
    admin.twoFactorEnabled = false;
    admin.twoFactorVerified = false;
    admin.twoFactorCode = null;
    admin.twoFactorCodeExpires = null;
    admin.twoFactorMethod = null;
    admin.totpEnabled = false;
    admin.totpSecret = null;
    
    await admin.save();
    
    res.json({ msg: '2FA has been disabled for your account' });
  } catch (err) {
    console.error('Error disabling 2FA:', err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   POST /api/admin/2fa/setup-authenticator
// @desc    Set up authenticator app for an admin account
// @access  Private
router.post('/2fa/setup-authenticator', authenticateAdmin, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id);
    
    if (!admin) {
      return res.status(404).json({ msg: 'Admin not found' });
    }
    
    // Generate TOTP secret
    const secret = speakeasy.generateSecret({
      name: `LiquorOnline:${admin.email}`,
      length: 20
    });
    
    // Save secret to admin record temporarily (will be confirmed after verification)
    admin.totpSecret = secret.base32;
    await admin.save();
    
    // Generate QR code URL for authenticator app
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);
    
    // Return TOTP details
    res.json({ 
      success: true,
      secret: secret.base32,
      qrCode: qrCodeUrl,
      msg: 'Scan the QR code with your authenticator app, then verify with the code shown in the app'
    });
  } catch (err) {
    console.error('Error setting up authenticator app:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   POST /api/admin/2fa/verify-authenticator
// @desc    Verify authenticator app setup
// @access  Private
router.post('/2fa/verify-authenticator', authenticateAdmin, async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ msg: 'Verification token is required' });
    }
    
    const admin = await Admin.findById(req.admin.id);
    
    if (!admin) {
      return res.status(404).json({ msg: 'Admin not found' });
    }
    
    if (!admin.totpSecret) {
      return res.status(400).json({ msg: 'TOTP setup not initiated' });
    }
    
    // Verify token against secret
    const verified = speakeasy.totp.verify({
      secret: admin.totpSecret,
      encoding: 'base32',
      token: token,
      window: 1 // Allow 1 period before and after for clock drift
    });
    
    if (!verified) {
      return res.status(400).json({ 
        success: false, 
        msg: 'Invalid authenticator code. Please make sure you entered the current code from your authenticator app.' 
      });
    }
    
    // Update admin record - TOTP is now verified
    admin.totpEnabled = true;
    admin.twoFactorEnabled = true;
    admin.twoFactorVerified = true;
    admin.twoFactorMethod = 'authenticator';
    
    await admin.save();
    
    res.json({ 
      success: true,
      msg: 'Authenticator app successfully set up and enabled'
    });
  } catch (err) {
    console.error('Error verifying authenticator setup:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route   POST /api/admin/2fa/verify-login-authenticator
// @desc    Verify authenticator app code during login
// @access  Public
router.post('/2fa/verify-login-authenticator', async (req, res) => {
  try {
    const { email, token } = req.body;
    
    if (!email || !token) {
      return res.status(400).json({ msg: 'Email and token are required' });
    }
    
    const admin = await Admin.findOne({ email });
    
    if (!admin) {
      return res.status(404).json({ msg: 'Admin not found' });
    }
    
    if (!admin.totpEnabled || !admin.totpSecret) {
      return res.status(400).json({ msg: 'Authenticator app is not set up for this account' });
    }
    
    // Verify token against secret
    const verified = speakeasy.totp.verify({
      secret: admin.totpSecret,
      encoding: 'base32',
      token: token,
      window: 1 // Allow 1 period before and after for clock drift
    });
    
    if (!verified) {
      return res.status(400).json({ msg: 'Invalid verification code' });
    }
    
    // Generate JWT token
    const jwtToken = jwt.sign(
      { id: admin._id, username: admin.username },
      require('../middleware/auth').JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    // Update last login time
    admin.lastLogin = new Date();
    await admin.save();
    
    // Set cookie
    res.cookie('adminToken', jwtToken, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production'
    });
    
    // Return success with role information
    res.json({
      success: true,
      message: 'Login successful',
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        lastLogin: admin.lastLogin,
        role: admin.role // Include role in response
      }
    });
  } catch (err) {
    console.error('Error verifying authenticator login:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router; 