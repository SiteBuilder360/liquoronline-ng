/**
 * Middleware to check if the authenticated user is a superadmin
 * This middleware should be used after the authenticateAdmin middleware
 */
const isSuperAdmin = (req, res, next) => {
  // Check if admin exists in request (should be set by auth middleware)
  if (!req.admin) {
    return res.status(403).json({ 
      success: false, 
      message: 'Admin access required' 
    });
  }
  
  // Check if the admin has superadmin role
  if (req.admin.role !== 'superadmin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Super Admin access required for this operation' 
    });
  }
  
  // If we've reached here, the user is a superadmin
  next();
};

module.exports = isSuperAdmin; 