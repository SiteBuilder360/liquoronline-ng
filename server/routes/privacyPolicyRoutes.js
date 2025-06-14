const express = require('express');
const router = express.Router();
const PrivacyPolicy = require('../models/PrivacyPolicy');


// Public route to get privacy policy content
router.get('/', async (req, res) => {
  try {
    let policy = await PrivacyPolicy.findOne();
    
    // If no policy exists, create one with default content
    if (!policy) {
      policy = new PrivacyPolicy();
      await policy.save();
    }
    
    res.json({
      success: true,
      data: policy
    });
  } catch (error) {
    console.error('Error fetching privacy policy:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch privacy policy'
    });
  }
});

// Admin route to update privacy policy content
router.put('/', async (req, res) => {
  try {
    const { title, content, updatedBy } = req.body;
    
    let policy = await PrivacyPolicy.findOne();
    
    if (!policy) {
      // Create new policy if none exists
      policy = new PrivacyPolicy({
        title: title || 'Privacy Policy',
        content: content || '',
        updatedBy: updatedBy || 'Admin'
      });
    } else {
      // Update existing policy
      policy.title = title || policy.title;
      policy.content = content || policy.content;
      policy.updatedBy = updatedBy || 'Admin';
    }
    
    await policy.save();
    
    res.json({
      success: true,
      message: 'Privacy policy updated successfully',
      data: policy
    });
  } catch (error) {
    console.error('Error updating privacy policy:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update privacy policy'
    });
  }
});

// Admin route to get privacy policy with metadata for editing
router.get('/admin', async (req, res) => {
  try {
    let policy = await PrivacyPolicy.findOne();
    
    // If no policy exists, create one with default content
    if (!policy) {
      policy = new PrivacyPolicy();
      await policy.save();
    }
    
    res.json({
      success: true,
      data: policy
    });
  } catch (error) {
    console.error('Error fetching privacy policy for admin:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch privacy policy'
    });
  }
});

module.exports = router; 