/**
 * Middleware to check if the authenticated user is an admin
 * This middleware should be used after the auth middleware
 */
const isAdmin = (req, res, next) => {
  // Check if admin exists in request (should be set by auth middleware)
  if (!req.admin) {
    return res.status(403).json({ 
      success: false, 
      message: 'Admin access required' 
    });
  }
  
  // If we've reached here, the user is an admin
  next();
};

module.exports = isAdmin; 