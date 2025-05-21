const jwt = require('jsonwebtoken');
const { Admin, User } = require('../models');

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key_change_in_production';

// Middleware to authenticate admin users
const authenticateAdmin = async (req, res, next) => {
  const adminToken = req.cookies.adminToken;

  if (!adminToken) {
    return res.status(401).json({ success: false, message: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(adminToken, JWT_SECRET);
    
    // Find admin by ID and include role information
    const admin = await Admin.findById(decoded.id).select('-password');
    
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Token is not valid' });
    }
    
    // Set admin in request
    req.admin = admin;
    next();
  } catch (err) {
    console.error('Error authenticating admin:', err.message);
    return res.status(401).json({ success: false, message: 'Token is not valid' });
  }
};

// Middleware to authenticate regular users
const authenticateUser = async (req, res, next) => {
  try {
    // Get token from cookies
    const token = req.cookies.userToken;
    
    // Check if token exists
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
    }
    
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Get user from database
    const user = await User.findById(decoded.id);
    
    // Check if user exists
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid authentication token' });
    }
    
    // Check if user is active
    if (user.isActive === false) {
      // Clear the auth cookie
      res.clearCookie('userToken');
      return res.status(403).json({ 
        success: false, 
        message: 'Account deactivated',
        errors: [
          { field: 'username', message: 'Your account has been deactivated by an administrator. Please contact support for assistance.' }
        ]
      });
    }
    
    // Attach user to request object
    req.user = user;
    
    // Proceed to next middleware
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Invalid or expired token. Please log in again.' });
    }
    
    console.error('Authentication error:', error);
    return res.status(500).json({ success: false, message: 'Server error during authentication' });
  }
};

module.exports = { 
  authenticateAdmin,
  authenticateUser,
  JWT_SECRET
}; 