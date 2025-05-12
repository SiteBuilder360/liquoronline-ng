/**
 * Middleware to restrict sales representatives to only access the orders page
 * This middleware should be used after authenticateSalesRep middleware
 */
const restrictSalesRepToOrders = (req, res, next) => {
  // Get the current URL path
  const path = req.originalUrl;
  
  // Check if the path contains 'orders' or is a specific allowed path
  // Allowing access to paths containing 'orders' and basic profile management
  if (
    path.includes('/api/orders') || 
    path.includes('/orders') || 
    path === '/api/sales-rep/profile' ||
    path === '/api/sales-rep/settings'
  ) {
    return next();
  }

  // Deny access to all other admin routes
  return res.status(403).json({ 
    success: false, 
    message: 'Access denied. Sales representatives can only access order management.' 
  });
};

module.exports = restrictSalesRepToOrders; 