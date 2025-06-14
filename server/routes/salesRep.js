const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const SalesRepresentative = require('../models/SalesRepresentative');
const authenticateSalesRep = require('../middleware/salesRepAuth');
const { verifyCaptcha } = require('../middleware/captcha');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const { sendPasswordResetEmail } = require('../services/adminEmailService');

// Generate a 6-digit numeric code
const generateResetCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// @route   POST /api/sales-rep/check-user-exists
// @desc    Check if sales rep user exists (for forgot password validation)
// @access  Public
router.post('/check-user-exists', async (req, res) => {
  try {
    const { email } = req.body;
    console.log('Checking sales rep existence for email:', email);

    if (!email) {
      return res.status(400).json({ 
        exists: false, 
        message: 'Email is required' 
      });
    }

    const salesRep = await SalesRepresentative.findOne({ email });
    
    console.log('Sales rep found:', salesRep ? `${salesRep.email}` : 'None');

    res.json({ 
      exists: !!salesRep,
      message: salesRep ? 'User found' : 'User not found'
    });
  } catch (err) {
    console.error('Error checking sales rep existence:', err.message);
    res.status(500).json({ 
      exists: false, 
      message: 'Server error' 
    });
  }
});

// @route   POST /api/sales-rep/login
// @desc    Login sales representative
// @access  Public
router.post('/login', verifyCaptcha, async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Find sales rep by username or email
    const salesRep = await SalesRepresentative.findOne({
      $or: [
        { username },
        { email: username }
      ]
    });
    
    // Check if sales rep exists
    if (!salesRep) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }
    
    // Check if password matches
    const isMatch = await salesRep.comparePassword(password);
    
    if (!isMatch) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }
    
    // Check if account is active
    if (!salesRep.isActive) {
      return res.status(403).json({ 
        success: false, 
        message: 'Your account is inactive. Please contact an administrator.' 
      });
    }
    
    // Check if 2FA is enabled
    if (salesRep.twoFactorEnabled) {
      // Generate new 2FA code if using email method
      if (salesRep.twoFactorMethod === 'email') {
        const twoFactorCode = generateResetCode();
        const twoFactorCodeExpires = new Date();
        twoFactorCodeExpires.setMinutes(twoFactorCodeExpires.getMinutes() + 10); // 10 minutes expiry
        
        salesRep.twoFactorCode = twoFactorCode;
        salesRep.twoFactorCodeExpires = twoFactorCodeExpires;
        await salesRep.save();
        
        // TODO: Send email with verification code
        // For now, just log it to console
        console.log(`2FA Code for ${salesRep.email}: ${twoFactorCode}`);
        
        // Return email address in masked form for UI
        const emailParts = salesRep.email.split('@');
        const maskedEmail = `${emailParts[0].substring(0, 2)}***@${emailParts[1]}`;
        
        return res.json({ 
          success: true, 
          requiresTwoFactor: true,
          twoFactorMethod: 'email',
          email: salesRep.email,
          emailMasked: maskedEmail,
          message: 'Please check your email for verification code'
        });
      }
      
      // If using authenticator app
      if (salesRep.twoFactorMethod === 'authenticator') {
        return res.json({
          success: true,
          requiresTwoFactor: true,
          twoFactorMethod: 'authenticator',
          email: salesRep.email,
          message: 'Please enter the code from your authenticator app'
        });
      }
    }
    
    // Create token payload
    const payload = {
      id: salesRep._id,
      username: salesRep.username,
      email: salesRep.email
    };
    
    // Sign token
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your_jwt_secret_key_change_in_production',
      { expiresIn: '1d' }
    );
    
    // Update last login
    salesRep.lastLogin = new Date();
    await salesRep.save();
    
    // Set token in cookie (httpOnly for security)
    res.cookie('salesRepToken', token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 1 day
      secure: process.env.NODE_ENV === 'production', // Only https in production
      sameSite: 'strict'
    });
    
    // Return success response
    return res.json({
      success: true,
      salesRep: {
        id: salesRep._id,
        username: salesRep.username,
        email: salesRep.email,
        lastLogin: salesRep.lastLogin
      }
    });
    
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error during login' 
    });
  }
});

// @route   POST /api/sales-rep/verify-2fa
// @desc    Verify 2FA code for sales representative
// @access  Public
router.post('/verify-2fa', async (req, res) => {
  try {
    const { email, code } = req.body;
    
    // Find sales rep by email
    const salesRep = await SalesRepresentative.findOne({ email });
    
    // Check if sales rep exists
    if (!salesRep) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid email' 
      });
    }
    
    // Check if 2FA is enabled
    if (!salesRep.twoFactorEnabled) {
      return res.status(400).json({ 
        success: false, 
        message: '2FA is not enabled for this account' 
      });
    }
    
    // Check if code is valid
    if (salesRep.twoFactorCode !== code) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid verification code' 
      });
    }
    
    // Check if code has expired
    if (salesRep.twoFactorCodeExpires < new Date()) {
      return res.status(400).json({ 
        success: false, 
        message: 'Verification code has expired' 
      });
    }
    
    // Create token payload
    const payload = {
      id: salesRep._id,
      username: salesRep.username,
      email: salesRep.email
    };
    
    // Sign token
    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your_jwt_secret_key_change_in_production',
      { expiresIn: '1d' }
    );
    
    // Clear 2FA code
    salesRep.twoFactorCode = null;
    salesRep.twoFactorCodeExpires = null;
    
    // Update last login
    salesRep.lastLogin = new Date();
    await salesRep.save();
    
    // Set token in cookie (httpOnly for security)
    res.cookie('salesRepToken', token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 1 day
      secure: process.env.NODE_ENV === 'production', // Only https in production
      sameSite: 'strict'
    });
    
    // Return success response
    return res.json({
      success: true,
      salesRep: {
        id: salesRep._id,
        username: salesRep.username,
        email: salesRep.email,
        lastLogin: salesRep.lastLogin
      }
    });
    
  } catch (error) {
    console.error('2FA verification error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error during verification' 
    });
  }
});

// @route   POST /api/sales-rep/verify-authenticator
// @desc    Verify authenticator app code for sales representative
// @access  Public
router.post('/verify-authenticator', async (req, res) => {
  try {
    const { email, token } = req.body;
    
    // Find sales rep by email
    const salesRep = await SalesRepresentative.findOne({ email });
    
    // Check if sales rep exists
    if (!salesRep) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid email' 
      });
    }
    
    // Check if authenticator is enabled
    if (!salesRep.totpEnabled) {
      return res.status(400).json({ 
        success: false, 
        message: 'Authenticator is not enabled for this account' 
      });
    }
    
    // Verify TOTP token
    const verified = speakeasy.totp.verify({
      secret: salesRep.totpSecret,
      encoding: 'base32',
      token: token,
      window: 1 // Allow a time skew of ±30 seconds
    });
    
    if (!verified) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid authentication code' 
      });
    }
    
    // Create token payload
    const payload = {
      id: salesRep._id,
      username: salesRep.username,
      email: salesRep.email
    };
    
    // Sign token
    const jwtToken = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your_jwt_secret_key_change_in_production',
      { expiresIn: '1d' }
    );
    
    // Update last login
    salesRep.lastLogin = new Date();
    await salesRep.save();
    
    // Set token in cookie (httpOnly for security)
    res.cookie('salesRepToken', jwtToken, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 1 day
      secure: process.env.NODE_ENV === 'production', // Only https in production
      sameSite: 'strict'
    });
    
    // Return success response
    return res.json({
      success: true,
      salesRep: {
        id: salesRep._id,
        username: salesRep.username,
        email: salesRep.email,
        lastLogin: salesRep.lastLogin
      }
    });
    
  } catch (error) {
    console.error('Authenticator verification error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error during verification' 
    });
  }
});

// @route   POST /api/sales-rep/logout
// @desc    Logout sales representative
// @access  Private
router.post('/logout', authenticateSalesRep, (req, res) => {
  // Clear the cookie
  res.clearCookie('salesRepToken');
  
  // Return success response
  return res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

// @route   GET /api/sales-rep/profile
// @desc    Get sales representative profile
// @access  Private
router.get('/profile', authenticateSalesRep, async (req, res) => {
  try {
    // Return only necessary info
    return res.json({
      success: true,
      salesRep: {
        id: req.salesRep._id,
        username: req.salesRep.username,
        email: req.salesRep.email,
        lastLogin: req.salesRep.lastLogin,
        twoFactorEnabled: req.salesRep.twoFactorEnabled,
        twoFactorMethod: req.salesRep.twoFactorMethod,
        totpEnabled: req.salesRep.totpEnabled
      }
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error fetching profile' 
    });
  }
});

// @route   POST /api/sales-rep/forgot-password
// @desc    Request password reset for sales rep
// @access  Public
router.post('/forgot-password', verifyCaptcha, async (req, res) => {
  try {
    const { email } = req.body;
    console.log('Sales rep password reset requested for email:', email);

    const salesRep = await SalesRepresentative.findOne({ email });
    if (!salesRep) {
      console.log('Sales rep not found for email:', email);
      return res.status(404).json({ message: 'Sales representative not found' });
    }

    // Generate reset code and set expiration
    const resetCode = generateResetCode();
    // Set expiration to 24 hours from now
    const resetCodeExpires = new Date();
    resetCodeExpires.setHours(resetCodeExpires.getHours() + 24);

    console.log('\n============== SALES REP RESET CODE DETAILS ==============');
    console.log(`RESET CODE FOR ${email}: ${resetCode}`);
    console.log(`CODE EXPIRES: ${resetCodeExpires}`);
    console.log(`CURRENT TIME: ${new Date()}`);
    console.log('=========================================================\n');

    salesRep.resetCode = resetCode;
    salesRep.resetCodeExpires = resetCodeExpires;
    await salesRep.save();

    // Send reset email
    try {
      await sendPasswordResetEmail(salesRep.email, resetCode);
      console.log('Reset email sent successfully to sales rep:', email);
    } catch (emailError) {
      console.error('Failed to send reset email to sales rep:', emailError);
      // Continue since salesRep record is already updated
    }

    res.json({ message: 'Reset code sent to email' });
  } catch (err) {
    console.error('Error in sales rep forgot-password route:', err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST /api/sales-rep/reset-password
// @desc    Reset password with code for sales rep
// @access  Public
router.post('/reset-password', verifyCaptcha, async (req, res) => {
  try {
    console.log('\n========== SALES REP RESET PASSWORD REQUEST ==========');
    console.log('Request body:', req.body);
    const { email, code, password, newPassword } = req.body;
    
    // Support both password and newPassword fields for backward compatibility
    const passwordToSet = newPassword || password;

    console.log(`Email: ${email}`);
    console.log(`Reset code provided: ${code}`);
    console.log(`Password provided: ${passwordToSet ? '********' : 'missing'}`);

    const salesRep = await SalesRepresentative.findOne({ email });
    if (!salesRep) {
      console.log('ERROR: Sales rep not found for email:', email);
      console.log('====================================================\n');
      return res.status(404).json({ message: 'Sales representative not found' });
    }

    console.log(`Sales rep found: ${salesRep.email}`);
    console.log(`Stored reset code: ${salesRep.resetCode}`);
    console.log(`Code expiration: ${salesRep.resetCodeExpires}`);

    const currentTime = new Date();
    const isExpired = salesRep.resetCodeExpires ? salesRep.resetCodeExpires < currentTime : true;
    const timeDiffMinutes = salesRep.resetCodeExpires ? 
      Math.round((salesRep.resetCodeExpires - currentTime) / 1000 / 60) : 'N/A';

    console.log(`Current time: ${currentTime}`);
    console.log(`Is code expired: ${isExpired}`);
    console.log(`Time until expiration: ${timeDiffMinutes} minutes`);
    
    console.log(`Code match check: ${code === salesRep.resetCode ? 'MATCH' : 'NO MATCH'}`);

    // Check if code matches
    if (!salesRep.resetCode || salesRep.resetCode !== code) {
      console.log('ERROR: Invalid reset code');
      console.log('====================================================\n');
      return res.status(400).json({ message: 'Invalid reset code' });
    }

    // Check if code is expired
    if (isExpired) {
      console.log('ERROR: Reset code has expired');
      console.log('====================================================\n');
      return res.status(400).json({ message: 'Reset code has expired' });
    }

    // Validate password
    if (!passwordToSet || passwordToSet.length < 6) {
      console.log('ERROR: Password must be at least 6 characters');
      console.log('====================================================\n');
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // Update password
    salesRep.password = passwordToSet; // Will be hashed by pre-save hook
    salesRep.resetCode = null;
    salesRep.resetCodeExpires = null;
    await salesRep.save();

    console.log('SUCCESS: Password reset successful for sales rep:', email);
    console.log('====================================================\n');

    res.json({ message: 'Password reset successful' });
  } catch (err) {
    console.error('Error in sales rep reset-password route:', err.message);
    console.log('====================================================\n');
    res.status(500).send('Server error');
  }
});

module.exports = router; 