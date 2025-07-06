const express = require('express');
const router = express.Router();
const { SEOSettings } = require('../models');
const { authenticateAdmin } = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');

// Get SEO settings
router.get('/', authenticateAdmin, isAdmin, async (req, res) => {
  try {
    let seoSettings = await SEOSettings.findOne();
    
    // If no settings exist, create default (disabled - client requirement)
    if (!seoSettings) {
      seoSettings = new SEOSettings({
        indexingEnabled: false, // Default: NO search engine visibility
        updatedBy: req.admin._id
      });
      await seoSettings.save();
    }
    
    res.json({
      success: true,
      data: seoSettings
    });
  } catch (error) {
    console.error('Error fetching SEO settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching SEO settings'
    });
  }
});

// Update SEO settings
router.put('/', authenticateAdmin, isAdmin, async (req, res) => {
  try {
    const { indexingEnabled } = req.body;
    
    if (typeof indexingEnabled !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'indexingEnabled must be a boolean value'
      });
    }
    
    let seoSettings = await SEOSettings.findOne();
    
    if (!seoSettings) {
      // Create new settings if none exist
      seoSettings = new SEOSettings({
        indexingEnabled,
        updatedBy: req.admin._id
      });
    } else {
      // Update existing settings
      seoSettings.indexingEnabled = indexingEnabled;
      seoSettings.updatedBy = req.admin._id;
      seoSettings.lastUpdated = new Date();
    }
    
    await seoSettings.save();
    
    res.json({
      success: true,
      message: 'SEO settings updated successfully',
      data: seoSettings
    });
  } catch (error) {
    console.error('Error updating SEO settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating SEO settings'
    });
  }
});

// Public route to get current indexing status (for frontend use)
router.get('/status', async (req, res) => {
  try {
    const seoSettings = await SEOSettings.findOne();
    
    res.json({
      success: true,
      indexingEnabled: seoSettings ? seoSettings.indexingEnabled : false
    });
  } catch (error) {
    console.error('Error fetching SEO status:', error);
    res.status(500).json({
      success: false,
      indexingEnabled: false // Default to disabled on error
    });
  }
});

module.exports = router; 