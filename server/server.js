// Import routes
const adminRoutes = require('./routes/admin');
const adminPasswordResetRoutes = require('./routes/adminPasswordReset');

// Use routes
app.use('/api/admin', adminRoutes);
app.use('/api/admin', adminPasswordResetRoutes); 