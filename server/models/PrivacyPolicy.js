const mongoose = require('mongoose');

const privacyPolicySchema = new mongoose.Schema({
  title: {
    type: String,
    default: 'Privacy Policy'
  },
  content: {
    type: String,
    required: true,
    default: `<h1>Privacy Policy</h1>
<p>This Privacy Policy describes how we collect, use, and protect your information when you use our services.</p>

<h2>Information We Collect</h2>
<p>We collect information you provide directly to us, such as when you create an account, make a purchase, or contact us.</p>

<h2>How We Use Your Information</h2>
<p>We use the information we collect to provide, maintain, and improve our services.</p>

<h2>Information Sharing</h2>
<p>We do not sell, trade, or otherwise transfer your personal information to third parties without your consent.</p>

<h2>Data Security</h2>
<p>We implement appropriate security measures to protect your personal information.</p>

<h2>Contact Us</h2>
<p>If you have any questions about this Privacy Policy, please contact us.</p>`
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  updatedBy: {
    type: String,
    default: 'System'
  }
}, {
  timestamps: true
});

// Middleware to update lastUpdated when content is modified
privacyPolicySchema.pre('save', function(next) {
  if (this.isModified('content') || this.isModified('title')) {
    this.lastUpdated = new Date();
  }
  next();
});

const PrivacyPolicy = mongoose.model('PrivacyPolicy', privacyPolicySchema);

module.exports = PrivacyPolicy; 