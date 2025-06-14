const express = require('express');
const router = express.Router();
const { NewsletterSubscriber, EmailTemplate } = require('../models');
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
 * @route POST /api/newsletter/subscribe
 * @desc Subscribe to newsletter and send confirmation email
 * @access Public
 */
router.post('/subscribe', verifyCaptcha, async (req, res) => {
  try {
    const { email } = req.body;

    // Basic validation
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    // Check if already subscribed
    const existingSubscriber = await NewsletterSubscriber.findOne({ email });
    if (existingSubscriber) {
      if (existingSubscriber.isActive) {
        return res.status(400).json({ 
          success: false, 
          message: 'This email is already subscribed to our newsletter' 
        });
      } else {
        // Reactivate subscription
        existingSubscriber.isActive = true;
        existingSubscriber.subscriptionDate = new Date();
        await existingSubscriber.save();
      }
    } else {
      // Create new subscriber
      await NewsletterSubscriber.create({ email });
    }

    // Get the confirmation email template
    const emailTemplate = await EmailTemplate.findOne({ 
      name: 'Newsletter Signup Confirmation',
      active: true 
    });

    if (emailTemplate) {
      // Send confirmation email
      let emailContent = emailTemplate.template;
      
      // Replace variables in the template
      emailContent = emailContent.replace(/{{email}}/g, email);

      await sendEmail({
        to: email,
        subject: emailTemplate.subject,
        html: emailContent
      });

      // Update last email sent date
      await NewsletterSubscriber.updateOne(
        { email },
        { lastEmailSent: new Date(), isConfirmed: true }
      );
    }

    res.status(200).json({ 
      success: true, 
      message: 'Thank you for subscribing to our newsletter!' 
    });
  } catch (error) {
    console.error('Newsletter subscription error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'An error occurred while processing your subscription' 
    });
  }
});

/**
 * @route GET /api/newsletter/subscribers
 * @desc Get all newsletter subscribers (for admin)
 * @access Private (Admin only)
 */
router.get('/subscribers', async (req, res) => {
  try {
    const subscribers = await NewsletterSubscriber.find()
      .sort({ subscriptionDate: -1 });
    
    res.status(200).json(subscribers);
  } catch (error) {
    console.error('Error fetching newsletter subscribers:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch newsletter subscribers' 
    });
  }
});

/**
 * @route DELETE /api/newsletter/unsubscribe/:email
 * @desc Unsubscribe from newsletter
 * @access Public
 */
router.delete('/unsubscribe/:email', async (req, res) => {
  try {
    const { email } = req.params;
    
    const subscriber = await NewsletterSubscriber.findOne({ email });
    if (!subscriber) {
      return res.status(404).json({ 
        success: false, 
        message: 'Subscription not found' 
      });
    }
    
    // Mark as inactive instead of removing
    subscriber.isActive = false;
    await subscriber.save();
    
    res.status(200).json({ 
      success: true, 
      message: 'Successfully unsubscribed from newsletter' 
    });
  } catch (error) {
    console.error('Error unsubscribing from newsletter:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to unsubscribe from newsletter' 
    });
  }
});

module.exports = router; 