const { authenticateAdmin } = require('./auth');

// Re-export the authenticateAdmin middleware for backwards compatibility
module.exports = authenticateAdmin; 