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

// Gmail credentials
const EMAIL_USER = process.env.EMAIL_USER || 'sameerh64h@gmail.com';
const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD || 'jqeqcjbowjgkuabr';

// Create reusable transporter object using SMTP transport
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASSWORD
  }
});

// Generate a random reset token
const generateResetToken = () => {
  return crypto.randomBytes(20).toString('hex');
};

// Send password reset email with code
const sendPasswordResetEmail = async (email, code) => { 
  const mailOptions = {
    from: process.env.EMAIL_USER,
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

module.exports = {
  generateResetToken,
  sendPasswordResetEmail
}; 