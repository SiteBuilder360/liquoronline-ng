const nodemailer = require('nodemailer');
const crypto = require('crypto');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file based on NODE_ENV
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.local';
const result = dotenv.config({ path: path.resolve(__dirname, '../', envFile) });

// Fallback to default .env if specific file not found
if (result.error) {
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
}

// Check if required SMTP settings exist
if (!process.env.EMAIL_SMTP_USER || !process.env.EMAIL_SMTP_PASS || 
    !process.env.EMAIL_SMTP_HOST || !process.env.EMAIL_SMTP_PORT) {
  console.error('ERROR: SMTP settings missing in environment variables');
  console.error('Required variables: EMAIL_SMTP_USER, EMAIL_SMTP_PASS, EMAIL_SMTP_HOST, EMAIL_SMTP_PORT');
  process.exit(1);
}

// Email credentials from environment variables
const EMAIL_SMTP_USER = process.env.EMAIL_SMTP_USER;
const EMAIL_SMTP_PASS = process.env.EMAIL_SMTP_PASS;

// Create reusable transporter object using SMTP transport
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SMTP_HOST,
  port: parseInt(process.env.EMAIL_SMTP_PORT),
  secure: process.env.EMAIL_SMTP_SECURE === 'true',
  auth: {
    user: EMAIL_SMTP_USER,
    pass: EMAIL_SMTP_PASS
  }
});

// Generate a random reset token
const generateResetToken = () => {
  return crypto.randomBytes(20).toString('hex');
};

// Send password reset email with code
const sendPasswordResetEmail = async (email, code) => { 
  const mailOptions = {
    from: EMAIL_SMTP_USER,
    to: email,
    subject: 'Password Reset Code',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Password Reset Request</h2>
        <p>You have requested to reset your password. Please use the following code to reset your password:</p>
        <div style="background-color: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0;">
          <h1 style="color: #333; margin: 0;">${code}</h1>
        </div>
        <p>This code will expire in 1 hour.</p>
        <p>If you did not request this password reset, please ignore this email.</p>
        <p style="color: #666; font-size: 12px; margin-top: 20px;">This is an automated message, please do not reply.</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Error sending reset email:', error);
    throw new Error('Failed to send reset email');
  }
};

// Send 2FA verification code email
const sendTwoFactorVerificationEmail = async (email, code) => {
  const mailOptions = {
    from: EMAIL_SMTP_USER,
    to: email,
    subject: 'Your 2FA Verification Code',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Two-Factor Authentication</h2>
        <p>You are logging in to your admin account. Please use the following verification code to complete your login:</p>
        <div style="background-color: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0;">
          <h1 style="color: #333; margin: 0;">${code}</h1>
        </div>
        <p>This code will expire in 10 minutes.</p>
        <p>If you did not attempt to log in, please secure your account immediately.</p>
        <p style="color: #666; font-size: 12px; margin-top: 20px;">This is an automated message, please do not reply.</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Error sending 2FA verification email:', error);
    throw new Error('Failed to send 2FA verification email');
  }
};

module.exports = {
  generateResetToken,
  sendPasswordResetEmail,
  sendTwoFactorVerificationEmail
}; 