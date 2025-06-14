const express = require('express');
const router = express.Router();
const { sendEmail } = require('../utils/emailService');

// CAPTCHA verification middleware
const verifyCaptcha = (req, res, next) => {
  const { captcha } = req.body;
  
  if (!captcha) {
    return res.status(400).json({ 
      success: false, 
      message: 'CAPTCHA is required' 
    });
  }
  
  if (!req.session.captcha) {
    return res.status(400).json({ 
      success: false, 
      message: 'CAPTCHA session expired. Please refresh and try again.' 
    });
  }
  
  if (captcha.toLowerCase() !== req.session.captcha) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid CAPTCHA. Please try again.' 
    });
  }
  
  // Clear CAPTCHA after successful verification
  req.session.captcha = null;
  next();
};

/**
 * @route POST /api/contact/submit
 * @desc Submit contact form
 * @access Public
 */
router.post('/submit', verifyCaptcha, async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Basic validation
    if (!name || !email || !subject) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name, email, and subject are required' 
      });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please enter a valid email address' 
      });
    }

    // Send email to admin
    const adminEmailContent = `
      <h2>New Contact Form Submission</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Subject:</strong> ${subject}</p>
      <p><strong>Message:</strong></p>
      <p>${message || 'No message provided'}</p>
      <hr>
      <p><em>This message was sent from the Liquor Online contact form.</em></p>
    `;

    await sendEmail({
      to: process.env.ADMIN_EMAIL || 'info@liquoronline.ca',
      subject: `Contact Form: ${subject}`,
      html: adminEmailContent,
      replyTo: email
    });

    // Send confirmation email to user
    const userEmailContent = `
      <h2>Thank you for contacting us!</h2>
      <p>Dear ${name},</p>
      <p>We have received your message and will get back to you as soon as possible.</p>
      <p><strong>Your message:</strong></p>
      <p><strong>Subject:</strong> ${subject}</p>
      <p>${message || 'No message provided'}</p>
      <hr>
      <p>Best regards,<br>The Liquor Online Team</p>
    `;

    await sendEmail({
      to: email,
      subject: 'Thank you for contacting Liquor Online',
      html: userEmailContent
    });

    res.status(200).json({ 
      success: true, 
      message: 'Thank you for your message! We will get back to you soon.' 
    });
  } catch (error) {
    console.error('Contact form submission error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'An error occurred while sending your message. Please try again later.' 
    });
  }
});

module.exports = router; 