const crypto = require('crypto');
const { User, LoginToken } = require('../models');
const { emailLoginLinkTemplate } = require('../utils/emailTemplates');
const nodemailer = require('nodemailer');

// Token expiration time (in minutes)
const TOKEN_EXPIRATION_MINUTES = 30;

// Create email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_SMTP_PORT || '465'),
  secure: process.env.EMAIL_SMTP_SECURE === 'true' || true,
  auth: {
    user: process.env.EMAIL_SMTP_USER || 'sameerh64h@gmail.com',
    pass: process.env.EMAIL_SMTP_PASS || 'jqeqcjbowjgkuabr'
  }
});

/**
 * Generate a secure random token for email login
 * @returns {string} Random token
 */
const generateLoginToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Create a login token for a user
 * @param {string} email - User's email address
 * @returns {Promise<string>} Login token
 */
const createLoginToken = async (email) => {
  try {
    // Check if the email exists in the user database
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      throw new Error('No user found with this email address');
    }
    
    // Delete any existing active tokens for this email to prevent token buildup
    await LoginToken.deleteMany({ 
      email: email.toLowerCase(),
      used: false,
      expiresAt: { $gt: new Date() }
    });
    
    // Generate a new token
    const token = generateLoginToken();
    
    // Calculate expiration (current time + expiration minutes)
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + TOKEN_EXPIRATION_MINUTES);
    
    // Create a new token document
    const loginToken = new LoginToken({
      email: email.toLowerCase(),
      token,
      expiresAt
    });
    
    // Save the token
    await loginToken.save();
    
    return token;
  } catch (error) {
    console.error('Error creating login token:', error);
    throw error;
  }
};

/**
 * Send login email with link
 * @param {string} email - User's email address
 * @param {string} token - Login token
 * @returns {Promise<boolean>} Success indicator
 */
const sendLoginEmail = async (email, token) => {
  try {
    // Generate the login URL
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const loginUrl = `${clientUrl}/verify-login?token=${token}`;
    
    console.log(`Sending login email to: ${email} with URL: ${loginUrl}`);
    
    // Generate the email HTML using the template
    const html = emailLoginLinkTemplate(loginUrl, TOKEN_EXPIRATION_MINUTES);
    
    // Send the email
    const info = await transporter.sendMail({
      from: process.env.EMAIL_SMTP_USER || 'sameerh64h@gmail.com',
      to: email,
      subject: 'Your Login Link - Liquor Online',
      html
    });
    
    console.log('Email sent successfully:', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending login email:', error);
    throw error;
  }
};

/**
 * Verify a login token and mark it as used
 * @param {string} token - Login token
 * @returns {Promise<Object>} User details
 */
const verifyLoginToken = async (token) => {
  try {
    // Find the token in the database
    const tokenDoc = await LoginToken.findOne({
      token,
      used: false,
      expiresAt: { $gt: new Date() }
    });
    
    if (!tokenDoc) {
      throw new Error('Invalid or expired token');
    }
    
    // Find the associated user
    const user = await User.findOne({ email: tokenDoc.email });
    
    if (!user) {
      throw new Error('User not found');
    }
    
    // Mark the token as used
    tokenDoc.used = true;
    await tokenDoc.save();
    
    // Return user info (without password)
    return {
      _id: user._id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      address: user.address,
      city: user.city,
      state: user.state,
      country: user.country,
      postalCode: user.postalCode,
      createdAt: user.createdAt
    };
  } catch (error) {
    console.error('Error verifying token:', error);
    throw error;
  }
};

module.exports = {
  createLoginToken,
  sendLoginEmail,
  verifyLoginToken,
  TOKEN_EXPIRATION_MINUTES
}; 