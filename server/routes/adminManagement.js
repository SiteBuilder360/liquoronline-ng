const express = require('express');
const router = express.Router();
const { Admin } = require('../models');
const { authenticateAdmin } = require('../middleware/auth');
const isSuperAdmin = require('../middleware/isSuperAdmin');
const argon2 = require('argon2');

/**
 * @route   GET /api/manage-admin
 * @desc    Get all admins
 * @access  Private - SuperAdmin only
 */
router.get('/', authenticateAdmin, isSuperAdmin, async (req, res) => {
  try {
    // Get all admins except the current superadmin
    const admins = await Admin.find({ _id: { $ne: req.admin._id } })
      .select('-password -resetCode -resetCodeExpires -twoFactorCode -twoFactorCodeExpires -totpSecret')
      .sort({ createdAt: -1 });
    
    res.json({ success: true, admins });
  } catch (error) {
    console.error('Error fetching admins:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   POST /api/manage-admin
 * @desc    Create a new admin
 * @access  Private - SuperAdmin only
 */
router.post('/', authenticateAdmin, isSuperAdmin, async (req, res) => {
  try {
    const { username, email, password, isActive } = req.body;
    
    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide all required fields', 
        errors: {
          username: !username ? 'Username is required' : undefined,
          email: !email ? 'Email is required' : undefined,
          password: !password ? 'Password is required' : undefined
        }
      });
    }
    
    // Check if username or email already exists
    const existingAdmin = await Admin.findOne({
      $or: [
        { username: username },
        { email: email }
      ]
    });
    
    if (existingAdmin) {
      if (existingAdmin.username === username) {
        return res.status(400).json({ 
          success: false, 
          message: 'Username already in use', 
          errors: { username: 'Username already exists and is used by another administrator' }
        });
      }
      
      if (existingAdmin.email === email) {
        // Check if superadmin
        const isSuper = existingAdmin.role === 'superadmin';
        return res.status(400).json({ 
          success: false, 
          message: `Email already in use by ${isSuper ? 'a super admin' : 'another administrator'}`, 
          errors: { email: `Email already exists and is used by ${isSuper ? 'a super admin' : 'another administrator'}` }
        });
      }
    }
    
    // Create new admin (always as regular admin, not superadmin)
    const newAdmin = new Admin({
      username,
      email,
      password, // Will be hashed by the pre-save hook
      role: 'admin', // Ensure new admins are created as regular admins
      isActive: isActive === undefined ? true : isActive
    });
    
    await newAdmin.save();
    
    res.status(201).json({
      success: true,
      message: 'Admin created successfully',
      admin: {
        _id: newAdmin._id,
        username: newAdmin.username,
        email: newAdmin.email,
        role: newAdmin.role,
        isActive: newAdmin.isActive,
        createdAt: newAdmin.createdAt
      }
    });
  } catch (error) {
    console.error('Error creating admin:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   GET /api/manage-admin/:id
 * @desc    Get admin by ID
 * @access  Private - SuperAdmin only
 */
router.get('/:id', authenticateAdmin, isSuperAdmin, async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id)
      .select('-password -resetCode -resetCodeExpires -twoFactorCode -twoFactorCodeExpires -totpSecret');
    
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }
    
    res.json({ success: true, admin });
  } catch (error) {
    console.error('Error fetching admin:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   PUT /api/manage-admin/:id
 * @desc    Update admin
 * @access  Private - SuperAdmin only
 */
router.put('/:id', authenticateAdmin, isSuperAdmin, async (req, res) => {
  try {
    const { username, email, password, isActive } = req.body;
    
    // Find admin by ID
    const admin = await Admin.findById(req.params.id);
    
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }
    
    // Cannot edit a superadmin
    if (admin.role === 'superadmin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Cannot modify a superadmin account' 
      });
    }
    
    // Check if username or email already exists (excluding this admin)
    if (username && username !== admin.username) {
      const existingUsername = await Admin.findOne({ 
        username, 
        _id: { $ne: admin._id } 
      });
      
      if (existingUsername) {
        // Check if superadmin
        const isSuper = existingUsername.role === 'superadmin';
        return res.status(400).json({ 
          success: false, 
          message: `Username already in use by ${isSuper ? 'a super admin' : 'another administrator'}`, 
          errors: { username: `Username already exists and is used by ${isSuper ? 'a super admin' : 'another administrator'}` }
        });
      }
      
      admin.username = username;
    }
    
    if (email && email !== admin.email) {
      const existingEmail = await Admin.findOne({ 
        email, 
        _id: { $ne: admin._id } 
      });
      
      if (existingEmail) {
        // Check if superadmin
        const isSuper = existingEmail.role === 'superadmin';
        return res.status(400).json({ 
          success: false, 
          message: `Email already in use by ${isSuper ? 'a super admin' : 'another administrator'}`, 
          errors: { email: `Email already exists and is used by ${isSuper ? 'a super admin' : 'another administrator'}` }
        });
      }
      
      admin.email = email;
    }
    
    // Update password if provided
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ 
          success: false, 
          message: 'Password must be at least 6 characters long', 
          errors: { password: 'Password must be at least 6 characters long' }
        });
      }
      admin.password = password; // Will be hashed by pre-save hook
    }
    
    // Update isActive if provided
    if (isActive !== undefined) {
      admin.isActive = isActive;
    }
    
    await admin.save();
    
    res.json({
      success: true,
      message: 'Admin updated successfully',
      admin: {
        _id: admin._id,
        username: admin.username,
        email: admin.email,
        role: admin.role,
        isActive: admin.isActive,
        createdAt: admin.createdAt,
        updatedAt: admin.updatedAt
      }
    });
  } catch (error) {
    console.error('Error updating admin:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   DELETE /api/manage-admin/:id
 * @desc    Delete admin
 * @access  Private - SuperAdmin only
 */
router.delete('/:id', authenticateAdmin, isSuperAdmin, async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }
    
    // Cannot delete a superadmin
    if (admin.role === 'superadmin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Cannot delete a superadmin account' 
      });
    }
    
    await Admin.findByIdAndDelete(req.params.id);
    
    res.json({ success: true, message: 'Admin deleted successfully' });
  } catch (error) {
    console.error('Error deleting admin:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   PATCH /api/manage-admin/:id/status
 * @desc    Update admin status (active/inactive)
 * @access  Private - SuperAdmin only
 */
router.patch('/:id/status', authenticateAdmin, isSuperAdmin, async (req, res) => {
  try {
    const { isActive } = req.body;
    
    if (isActive === undefined) {
      return res.status(400).json({ 
        success: false, 
        message: 'isActive field is required',
        errors: { isActive: 'Status is required' }
      });
    }
    
    const admin = await Admin.findById(req.params.id);
    
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }
    
    // Cannot update status of a superadmin
    if (admin.role === 'superadmin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Cannot modify a superadmin account' 
      });
    }
    
    admin.isActive = isActive;
    await admin.save();
    
    res.json({ 
      success: true, 
      message: `Admin ${isActive ? 'activated' : 'deactivated'} successfully`,
      admin: {
        _id: admin._id,
        isActive: admin.isActive
      }
    });
  } catch (error) {
    console.error('Error updating admin status:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   POST /api/manage-admin/:id/reset-password
 * @desc    Reset admin password
 * @access  Private - SuperAdmin only
 */
router.post('/:id/reset-password', authenticateAdmin, isSuperAdmin, async (req, res) => {
  try {
    const { newPassword } = req.body;
    
    if (!newPassword) {
      return res.status(400).json({ 
        success: false, 
        message: 'New password is required',
        errors: { newPassword: 'New password is required' }
      });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: 'Password must be at least 6 characters long',
        errors: { newPassword: 'Password must be at least 6 characters long' }
      });
    }
    
    const admin = await Admin.findById(req.params.id);
    
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }
    
    // Cannot reset password for a superadmin
    if (admin.role === 'superadmin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Cannot modify a superadmin account' 
      });
    }
    
    admin.password = newPassword; // Will be hashed by pre-save hook
    await admin.save();
    
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    console.error('Error resetting admin password:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router; 