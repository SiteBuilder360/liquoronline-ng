const express = require('express');
const router = express.Router();
const RecommendationImageSettings = require('../models/RecommendationImageSettings');
const { authenticateAdmin } = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');

// Debug route to test if the router is working
router.get('/test', (req, res) => {
  console.log('Test route hit!');
  res.json({ message: 'Recommendation image settings routes are working!', timestamp: new Date().toISOString() });
});

// Get recommendation image settings
router.get('/', async (req, res) => {
  try {
    console.log('Fetching recommendation image settings...');
    
    // Set JSON content type explicitly
    res.setHeader('Content-Type', 'application/json');
    
    // Check if RecommendationImageSettings model is available
    if (!RecommendationImageSettings) {
      console.error('RecommendationImageSettings model is not available');
      return res.status(500).json({ error: 'Model not available' });
    }
    
    let settings = await RecommendationImageSettings.findOne({ active: true });
    
    // If no settings exist, return default values
    if (!settings) {
      console.log('No settings found, returning defaults');
      const defaultSettings = {
        width: null,
        height: null,
        aspectRatio: null,
        description: null
      };
      return res.status(200).json(defaultSettings);
    }
    
    console.log('Settings found:', settings);
    res.status(200).json(settings);
  } catch (error) {
    console.error('Error fetching recommendation image settings:', error);
    console.error('Error stack:', error.stack);
    // Ensure we always return JSON, even on error
    res.setHeader('Content-Type', 'application/json');
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// Create or update recommendation image settings
router.post('/', authenticateAdmin, isAdmin, async (req, res) => {
  try {
    const { width, height, aspectRatio, description } = req.body;
    
    console.log('Received recommendation image settings update:', req.body);
    
    // Find existing settings or create new
    let settings = await RecommendationImageSettings.findOne({ active: true });
    
    if (settings) {
      // Update existing settings
      settings.width = width || null;
      settings.height = height || null;
      settings.aspectRatio = aspectRatio || null;
      settings.description = description || null;
      settings.updatedAt = new Date();
      
      await settings.save();
      console.log('Updated existing recommendation image settings:', settings);
    } else {
      // Create new settings
      settings = new RecommendationImageSettings({
        width: width || null,
        height: height || null,
        aspectRatio: aspectRatio || null,
        description: description || null,
        active: true
      });
      
      await settings.save();
      console.log('Created new recommendation image settings:', settings);
    }
    
    res.status(200).json(settings);
  } catch (error) {
    console.error('Error updating recommendation image settings:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update recommendation image settings (alternative PUT endpoint)
router.put('/', authenticateAdmin, isAdmin, async (req, res) => {
  try {
    const { width, height, aspectRatio, description } = req.body;
    
    console.log('Received recommendation image settings update via PUT:', req.body);
    
    // Find existing settings or create new
    let settings = await RecommendationImageSettings.findOne({ active: true });
    
    if (settings) {
      // Update existing settings
      settings.width = width || null;
      settings.height = height || null;
      settings.aspectRatio = aspectRatio || null;
      settings.description = description || null;
      settings.updatedAt = new Date();
      
      await settings.save();
      console.log('Updated existing recommendation image settings via PUT:', settings);
    } else {
      // Create new settings
      settings = new RecommendationImageSettings({
        width: width || null,
        height: height || null,
        aspectRatio: aspectRatio || null,
        description: description || null,
        active: true
      });
      
      await settings.save();
      console.log('Created new recommendation image settings via PUT:', settings);
    }
    
    res.status(200).json(settings);
  } catch (error) {
    console.error('Error updating recommendation image settings via PUT:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete recommendation image settings
router.delete('/', authenticateAdmin, isAdmin, async (req, res) => {
  try {
    const result = await RecommendationImageSettings.findOneAndDelete({ active: true });
    
    if (!result) {
      return res.status(404).json({ error: 'Recommendation image settings not found' });
    }
    
    res.status(200).json({ message: 'Recommendation image settings deleted successfully' });
  } catch (error) {
    console.error('Error deleting recommendation image settings:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router; 