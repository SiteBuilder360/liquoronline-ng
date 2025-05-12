const jwt = require('jsonwebtoken');
const { SalesRepresentative } = require('../models');

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key_change_in_production';

// Middleware to authenticate sales representatives
const authenticateSalesRep = async (req, res, next) => {
  try {
    // Get token from cookies or Authorization header for hosted environment
    const token = req.cookies.salesRepToken || 
                  (req.headers.authorization && req.headers.authorization.startsWith('Bearer') 
                    ? req.headers.authorization.split(' ')[1] 
                    : null);
    
    // Check if token exists
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
    }
    
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Get sales representative from database
    const salesRep = await SalesRepresentative.findById(decoded.id);
    
    // Check if sales representative exists
    if (!salesRep) {
      return res.status(401).json({ success: false, message: 'Invalid authentication token' });
    }
    
    // Check if sales representative is active
    if (!salesRep.isActive) {
      return res.status(403).json({ success: false, message: 'Account is inactive. Please contact support.' });
    }
    
    // Attach sales representative to request object
    req.salesRep = salesRep;
    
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

// Export the middleware function directly
module.exports = authenticateSalesRep;
// Also export JWT_SECRET as a property
module.exports.JWT_SECRET = JWT_SECRET; 