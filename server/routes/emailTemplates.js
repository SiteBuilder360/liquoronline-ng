const express = require('express');
const router = express.Router();
const { EmailTemplate } = require('../models');
const { authenticateAdmin } = require('../middleware/auth');

/**
 * @route   GET /api/email-templates
 * @desc    Get all email templates
 * @access  Admin
 */
router.get('/', authenticateAdmin, async (req, res) => {
  try {
    const templates = await EmailTemplate.find().sort({ createdAt: -1 });
    res.json(templates);
  } catch (error) {
    console.error('Error fetching email templates:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/email-templates/:id
 * @desc    Get email template by ID
 * @access  Admin
 */
router.get('/:id', authenticateAdmin, async (req, res) => {
  try {
    const template = await EmailTemplate.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }
    res.json(template);
  } catch (error) {
    console.error('Error fetching email template:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   POST /api/email-templates
 * @desc    Create a new email template
 * @access  Admin
 */
router.post('/', authenticateAdmin, async (req, res) => {
  try {
    const { name, type, subject, description, template, variables } = req.body;

    // Check if template with same name already exists
    const existingTemplate = await EmailTemplate.findOne({ name });
    if (existingTemplate) {
      return res.status(400).json({ message: 'A template with this name already exists' });
    }

    const newTemplate = new EmailTemplate({
      name,
      type,
      subject,
      description,
      template,
      variables: variables || []
    });

    await newTemplate.save();
    res.status(201).json(newTemplate);
  } catch (error) {
    console.error('Error creating email template:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   PUT /api/email-templates/:id
 * @desc    Update email template
 * @access  Admin
 */
router.put('/:id', authenticateAdmin, async (req, res) => {
  try {
    const { name, type, subject, description, template, variables, active } = req.body;

    // Check if another template with the same name exists (excluding this one)
    const existingTemplate = await EmailTemplate.findOne({ 
      name, 
      _id: { $ne: req.params.id } 
    });
    
    if (existingTemplate) {
      return res.status(400).json({ message: 'Another template with this name already exists' });
    }

    const updatedTemplate = await EmailTemplate.findByIdAndUpdate(
      req.params.id,
      {
        name,
        type,
        subject,
        description,
        template,
        variables: variables || [],
        active,
        updatedAt: Date.now()
      },
      { new: true }
    );

    if (!updatedTemplate) {
      return res.status(404).json({ message: 'Template not found' });
    }

    res.json(updatedTemplate);
  } catch (error) {
    console.error('Error updating email template:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   DELETE /api/email-templates/:id
 * @desc    Delete email template
 * @access  Admin
 */
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const template = await EmailTemplate.findByIdAndDelete(req.params.id);
    
    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }
    
    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    console.error('Error deleting email template:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * @route   GET /api/email-templates/type/:type
 * @desc    Get email templates by type (admin/user)
 * @access  Admin
 */
router.get('/type/:type', authenticateAdmin, async (req, res) => {
  try {
    const { type } = req.params;
    
    if (!['admin', 'user'].includes(type)) {
      return res.status(400).json({ message: 'Invalid template type' });
    }
    
    const templates = await EmailTemplate.find({ type }).sort({ createdAt: -1 });
    res.json(templates);
  } catch (error) {
    console.error('Error fetching email templates by type:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router; 