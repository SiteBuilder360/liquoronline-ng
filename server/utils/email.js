const nodemailer = require('nodemailer');

// Check if required SMTP settings exist
if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD || 
    !process.env.SMTP_HOST || !process.env.SMTP_PORT) {
  console.error('ERROR: SMTP settings missing in environment variables');
  console.error('Required variables: EMAIL_USER, EMAIL_PASSWORD, SMTP_HOST, SMTP_PORT');
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

const sendResetPasswordEmail = async (email, token) => {
  try {
    const resetUrl = `${process.env.CLIENT_URL}/admin/reset-password/${token}`;
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Password Reset Request',
      html: `
        <h2>Password Reset Request</h2>
        <p>You have requested to reset your password. Click the link below to proceed:</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>This link will expire in 1 hour.</p>
        <p>If you did not request this password reset, please ignore this email.</p>
      `
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Error sending reset password email:', error);
    return false;
  }
};

module.exports = {
  sendResetPasswordEmail
}; 