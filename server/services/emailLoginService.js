const crypto = require('crypto');
const { User, LoginToken, SiteCustomization } = require('../models');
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
 * Get the email logo from the database
 * @returns {Promise<Object>} - The email logo configuration or null if not found
 */
const getEmailLogo = async () => {
  try {
    console.log('[emailLoginService] Attempting to fetch email logo configuration');
    const logoConfig = await SiteCustomization.findOne({ section: 'email_logo', active: true });
    console.log(`[emailLoginService] Email logo config found: ${logoConfig ? 'Yes' : 'No'}`);
    
    if (logoConfig && logoConfig.content && logoConfig.content.imageUrl) {
      return {
        imageUrl: logoConfig.content.imageUrl,
        alt: logoConfig.content.alt || 'Email Logo',
        width: logoConfig.content.width || 150,
        height: logoConfig.content.height || 60
      };
    }
    
    return null;
  } catch (error) {
    console.error('[emailLoginService] Error fetching email logo:', error);
    return null;
  }
};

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
    
    // Get email logo configuration
    const emailLogo = await getEmailLogo();
    
    // Generate the email HTML using the template
    let html = emailLoginLinkTemplate(loginUrl, TOKEN_EXPIRATION_MINUTES);
    
    // Add email logo if available
    if (emailLogo && emailLogo.imageUrl) {
      const logoHtml = `<img src="${emailLogo.imageUrl}" alt="${emailLogo.alt}" width="${emailLogo.width}" height="${emailLogo.height}" style="display: block; margin: 0 auto 20px auto;" />`;
      
      // Replace {{emailLogo}} placeholder if it exists, otherwise add at the beginning
      if (html.includes('{{emailLogo}}')) {
        html = html.replace(/{{emailLogo}}/g, logoHtml);
      } else {
        // Add logo at the beginning of the email body (after opening body tag if it exists)
        if (html.includes('<body')) {
          html = html.replace(/(<body[^>]*>)/i, `$1\n${logoHtml}`);
        } else {
          html = logoHtml + html;
        }
      }
    } else {
      // Remove {{emailLogo}} placeholder if no logo is configured
      html = html.replace(/{{emailLogo}}/g, '');
    }
    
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