const express = require('express');
const router = express.Router();
const { SalesRepresentative } = require('../models');
const { authenticateAdmin } = require('../middleware/auth');
const argon2 = require('argon2');

// @route   GET /api/manage-sales-rep
// @desc    Get all sales representatives
// @access  Private (Admin only)
router.get('/', authenticateAdmin, async (req, res) => {
  try {
    // Get all sales reps without returning password and sensitive fields
    const salesReps = await SalesRepresentative.find({})
      .select('-password -resetCode -resetCodeExpires -twoFactorCode -twoFactorCodeExpires -totpSecret')
      .sort({ createdAt: -1 });
    
    return res.json({
      success: true,
      salesReps
    });
  } catch (error) {
    console.error('Error fetching sales representatives:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching sales representatives'
    });
  }
});

// @route   GET /api/manage-sales-rep/:id
// @desc    Get a specific sales representative
// @access  Private (Admin only)
router.get('/:id', authenticateAdmin, async (req, res) => {
  try {
    const salesRep = await SalesRepresentative.findById(req.params.id)
      .select('-password -resetCode -resetCodeExpires -twoFactorCode -twoFactorCodeExpires -totpSecret');
    
    if (!salesRep) {
      return res.status(404).json({
        success: false,
        message: 'Sales representative not found'
      });
    }
    
    return res.json({
      success: true,
      salesRep
    });
  } catch (error) {
    console.error('Error fetching sales representative:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching sales representative'
    });
  }
});

// @route   POST /api/manage-sales-rep
// @desc    Create a new sales representative
// @access  Private (Admin only)
router.post('/', authenticateAdmin, async (req, res) => {
  try {
    const { username, email, password, isActive } = req.body;
    
    // Validate all required fields
    const validationErrors = {};
    
    // Username validation
    const trimmedUsername = username ? username.trim() : '';
    if (!trimmedUsername) {
      validationErrors.username = 'Username is required';
    } else if (trimmedUsername.length < 3) {
      validationErrors.username = 'Username must be at least 3 characters long';
    }
    
    // Email validation - use the precise regex that matches the schema
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    const trimmedEmail = email ? email.trim() : '';
    if (!trimmedEmail) {
      validationErrors.email = 'Email address is required';
    } else if (!emailRegex.test(trimmedEmail)) {
      validationErrors.email = 'Please enter a valid email address (e.g., user@example.com)';
    }
    
    // Password validation
    if (!password) {
      validationErrors.password = 'Password is required';
    } else if (password.length < 6) {
      validationErrors.password = 'Password must be at least 6 characters long';
    }
    
    // Return validation errors if any
    if (Object.keys(validationErrors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Please fix the validation errors below',
        errors: validationErrors
      });
    }
    
    // Check if username or email already exists
    const existingUser = await SalesRepresentative.findOne({
      $or: [
        { username: trimmedUsername },
        { email: trimmedEmail }
      ]
    });
    
    if (existingUser) {
      // Determine which field already exists
      const duplicateErrors = {};
      if (existingUser.username.toLowerCase() === trimmedUsername.toLowerCase()) {
        duplicateErrors.username = 'A sales representative with this username already exists';
      }
      if (existingUser.email.toLowerCase() === trimmedEmail.toLowerCase()) {
        duplicateErrors.email = 'A sales representative with this email already exists';
      }
      
      return res.status(400).json({
        success: false,
        message: 'Account already exists with these credentials',
        errors: duplicateErrors
      });
    }
    
    // Create new sales representative
    const newSalesRep = new SalesRepresentative({
      username: trimmedUsername,
      email: trimmedEmail,
      password,
      isActive: isActive !== undefined ? isActive : true
    });
    
    // Save to database (password will be hashed by the pre-save hook)
    await newSalesRep.save();
    
    // Return the new sales rep without sensitive information
    return res.status(201).json({
      success: true,
      message: 'Sales representative created successfully',
      salesRep: {
        id: newSalesRep._id,
        username: newSalesRep.username,
        email: newSalesRep.email,
        isActive: newSalesRep.isActive,
        createdAt: newSalesRep.createdAt
      }
    });
  } catch (error) {
    console.error('Error creating sales representative:', error);
    
    // If it's a validation error, return more helpful information
    if (error.name === 'ValidationError') {
      const validationErrors = {};
      
      for (const field in error.errors) {
        // Provide user-friendly error messages
        if (field === 'email') {
          validationErrors.email = 'Please enter a valid email address (e.g., user@example.com)';
        } else if (field === 'username') {
          validationErrors.username = 'Username is required and must be at least 3 characters';
        } else if (field === 'password') {
          validationErrors.password = 'Password is required and must be at least 6 characters';
        } else {
          validationErrors[field] = error.errors[field].message;
        }
      }
      
      return res.status(400).json({
        success: false,
        message: 'Please fix the validation errors below',
        errors: validationErrors
      });
    }
    
    // If it's a duplicate key error (MongoDB specific)
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      const fieldErrors = {};
      
      if (field === 'username') {
        fieldErrors.username = 'This username is already taken';
      } else if (field === 'email') {
        fieldErrors.email = 'This email address is already registered';
      } else {
        fieldErrors[field] = `This ${field} already exists`;
      }
      
      return res.status(400).json({
        success: false,
        message: 'Account already exists with these credentials',
        errors: fieldErrors
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Server error while creating sales representative',
      errorDetail: 'The system encountered an unexpected error. Please try again later.'
    });
  }
});

// @route   PUT /api/manage-sales-rep/:id
// @desc    Update a sales representative
// @access  Private (Admin only)
router.put('/:id', authenticateAdmin, async (req, res) => {
  try {
    const { username, email, password, isActive, twoFactorEnabled } = req.body;
    
    // Find the sales rep
    const salesRep = await SalesRepresentative.findById(req.params.id);
    
    if (!salesRep) {
      return res.status(404).json({
        success: false,
        message: 'Sales representative not found',
        errorDetail: 'The sales representative you are trying to update does not exist or has been deleted.'
      });
    }
    
    // Initialize validation errors
    const validationErrors = {};
    
    // Validate username if provided
    let trimmedUsername = null;
    if (username !== undefined) {
      trimmedUsername = username.trim();
      if (!trimmedUsername) {
        validationErrors.username = 'Username is required';
      } else if (trimmedUsername.length < 3) {
        validationErrors.username = 'Username must be at least 3 characters long';
      }
    }
    
    // Validate email if provided
    let trimmedEmail = null;
    if (email !== undefined) {
      const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
      trimmedEmail = email.trim();
      
      if (!trimmedEmail) {
        validationErrors.email = 'Email address is required';
      } else if (!emailRegex.test(trimmedEmail)) {
        validationErrors.email = 'Please enter a valid email address (e.g., user@example.com)';
      }
    }
    
    // Validate password if provided
    if (password !== undefined) {
      if (password === '') {
        validationErrors.password = 'Password cannot be empty. Leave this field blank to keep the current password.';
      } else if (password.length < 6) {
        validationErrors.password = 'Password must be at least 6 characters long';
      }
    }
    
    // Return validation errors if any
    if (Object.keys(validationErrors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Please fix the validation errors below',
        errors: validationErrors
      });
    }
    
    // Check for duplicate username or email if they're being changed
    if ((trimmedUsername && trimmedUsername !== salesRep.username) || 
        (trimmedEmail && trimmedEmail !== salesRep.email)) {
      
      const existingUserQuery = {
        _id: { $ne: req.params.id } // Exclude the current user
      };
      
      // Build the $or conditions based on what's being changed
      const orConditions = [];
      if (trimmedUsername && trimmedUsername !== salesRep.username) {
        orConditions.push({ username: trimmedUsername });
      }
      
      if (trimmedEmail && trimmedEmail !== salesRep.email) {
        orConditions.push({ email: trimmedEmail });
      }
      
      if (orConditions.length > 0) {
        existingUserQuery.$or = orConditions;
        
        const existingUser = await SalesRepresentative.findOne(existingUserQuery);
        
        if (existingUser) {
          // Determine which field already exists
          const duplicateErrors = {};
          
          if (trimmedUsername && existingUser.username.toLowerCase() === trimmedUsername.toLowerCase()) {
            duplicateErrors.username = 'A sales representative with this username already exists';
          }
          
          if (trimmedEmail && existingUser.email.toLowerCase() === trimmedEmail.toLowerCase()) {
            duplicateErrors.email = 'A sales representative with this email already exists';
          }
          
          return res.status(400).json({
            success: false,
            message: 'Cannot update: duplicate username or email detected',
            errors: duplicateErrors
          });
        }
      }
    }
    
    // Update fields if provided and validated
    if (trimmedUsername) salesRep.username = trimmedUsername;
    if (trimmedEmail) salesRep.email = trimmedEmail;
    if (password) salesRep.password = password; // Will be hashed by pre-save hook
    if (isActive !== undefined) salesRep.isActive = isActive;
    if (twoFactorEnabled !== undefined) {
      salesRep.twoFactorEnabled = twoFactorEnabled;
      
      // If disabling 2FA, reset related fields
      if (!twoFactorEnabled) {
        salesRep.twoFactorMethod = null;
        salesRep.twoFactorVerified = false;
        salesRep.totpEnabled = false;
        salesRep.totpSecret = null;
      }
    }
    
    try {
      await salesRep.save();
      
      // Return the updated sales rep without sensitive information
      return res.json({
        success: true,
        message: 'Sales representative updated successfully',
        salesRep: {
          id: salesRep._id,
          username: salesRep.username,
          email: salesRep.email,
          isActive: salesRep.isActive,
          twoFactorEnabled: salesRep.twoFactorEnabled,
          twoFactorMethod: salesRep.twoFactorMethod,
          updatedAt: salesRep.updatedAt
        }
      });
    } catch (validationError) {
      if (validationError.name === 'ValidationError') {
        const validationErrors = {};
        
        for (const field in validationError.errors) {
          // Provide user-friendly error messages
          if (field === 'email') {
            validationErrors.email = 'Please enter a valid email address (e.g., user@example.com)';
          } else if (field === 'username') {
            validationErrors.username = 'Username is required and must be at least 3 characters';
          } else if (field === 'password') {
            validationErrors.password = 'Password must be at least 6 characters long';
          } else {
            validationErrors[field] = validationError.errors[field].message;
          }
        }
        
        return res.status(400).json({
          success: false,
          message: 'Please fix the validation errors below',
          errors: validationErrors
        });
      }
      
      // If it's a duplicate key error (MongoDB specific)
      if (validationError.code === 11000) {
        const field = Object.keys(validationError.keyPattern)[0];
        const fieldErrors = {};
        
        if (field === 'username') {
          fieldErrors.username = 'This username is already taken';
        } else if (field === 'email') {
          fieldErrors.email = 'This email address is already registered';
        } else {
          fieldErrors[field] = `This ${field} already exists`;
        }
        
        return res.status(400).json({
          success: false,
          message: 'Cannot update: duplicate values detected',
          errors: fieldErrors
        });
      }
      
      throw validationError;
    }
  } catch (error) {
    console.error('Error updating sales representative:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while updating sales representative',
      errorDetail: 'The system encountered an unexpected error. Please try again later.'
    });
  }
});

// @route   PATCH /api/manage-sales-rep/:id/status
// @desc    Toggle active status of a sales representative
// @access  Private (Admin only)
router.patch('/:id/status', authenticateAdmin, async (req, res) => {
  try {
    const { isActive } = req.body;
    
    if (isActive === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Status change failed',
        errors: {
          isActive: 'Active status field is required'
        }
      });
    }
    
    const salesRep = await SalesRepresentative.findById(req.params.id);
    
    if (!salesRep) {
      return res.status(404).json({
        success: false,
        message: 'Sales representative not found',
        errorDetail: 'The sales representative you are trying to update does not exist or has been deleted.'
      });
    }
    
    // If status is already what we're trying to set it to
    if (salesRep.isActive === isActive) {
      return res.status(400).json({
        success: false,
        message: `Sales representative is already ${isActive ? 'active' : 'inactive'}`,
        errors: {
          isActive: `The sales representative is already ${isActive ? 'active' : 'inactive'}`
        }
      });
    }
    
    salesRep.isActive = isActive;
    await salesRep.save();
    
    return res.json({
      success: true,
      message: `Sales representative ${isActive ? 'activated' : 'deactivated'} successfully`,
      isActive
    });
  } catch (error) {
    console.error('Error toggling sales representative status:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while toggling sales representative status',
      errorDetail: 'The system encountered an unexpected error. Please try again later.'
    });
  }
});

// @route   DELETE /api/manage-sales-rep/:id
// @desc    Delete a sales representative
// @access  Private (Admin only)
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const salesRep = await SalesRepresentative.findById(req.params.id);
    
    if (!salesRep) {
      return res.status(404).json({
        success: false,
        message: 'Sales representative not found',
        errorDetail: 'The sales representative you are trying to delete does not exist or has already been deleted.'
      });
    }
    
    // Try to delete the sales rep
    try {
      await SalesRepresentative.findByIdAndDelete(req.params.id);
      
      return res.json({
        success: true,
        message: 'Sales representative deleted successfully',
        deletedUser: {
          id: salesRep._id,
          username: salesRep.username,
          email: salesRep.email
        }
      });
    } catch (deleteError) {
      console.error('Error during delete operation:', deleteError);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete sales representative',
        errorDetail: 'The system encountered an error while trying to delete this account. Please try again later.'
      });
    }
  } catch (error) {
    console.error('Error deleting sales representative:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting sales representative',
      errorDetail: 'The system encountered an unexpected error. Please try again later.'
    });
  }
});

// @route   POST /api/manage-sales-rep/:id/reset-password
// @desc    Reset password for a sales representative
// @access  Private (Admin only)
router.post('/:id/reset-password', authenticateAdmin, async (req, res) => {
  try {
    const { newPassword } = req.body;
    
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long'
      });
    }
    
    const salesRep = await SalesRepresentative.findById(req.params.id);
    
    if (!salesRep) {
      return res.status(404).json({
        success: false,
        message: 'Sales representative not found'
      });
    }
    
    // Update password (will be hashed by pre-save hook)
    salesRep.password = newPassword;
    await salesRep.save();
    
    return res.json({
      success: true,
      message: 'Password has been reset successfully'
    });
  } catch (error) {
    console.error('Error resetting sales representative password:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while resetting password'
    });
  }
});

module.exports = router; 