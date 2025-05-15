/**
 * Email Templates Loader Script
 * 
 * This script automatically loads email templates during server startup
 * if they don't already exist in the database. It ensures that all required
 * email templates are available without modifying existing templates.
 */
const { EmailTemplate } = require('../models');
const { 
  adminPasswordResetTemplate, 
  adminTwoFactorTemplate, 
  adminPasswordResetLinkTemplate,
  userOrderConfirmationTemplate 
} = require('../utils/emailTemplates');

// Create a dummy order object for sample templates
const dummyOrder = {
  orderId: 'ORD-12345678',
  createdAt: new Date(),
  status: 'processing',
  customerInfo: {
    firstName: 'John',
    lastName: 'Doe',
    email: 'johndoe@example.com',
    address: {
      street: '123 Main St',
      city: 'Anytown',
      state: 'CA',
      zipCode: '12345',
      country: 'United States'
    }
  },
  items: [
    {
      name: 'Sample Product 1',
      price: 24.99,
      quantity: 2
    },
    {
      name: 'Sample Product 2',
      price: 19.99,
      salePrice: 14.99,
      quantity: 1
    }
  ],
  subtotal: 64.97,
  tax: 5.20,
  shippingCost: 9.99,
  total: 80.16,
  shippingMethod: 'Standard Shipping'
};

// Standard templates that should always be available
const standardTemplates = [
  {
    name: 'Admin Password Reset Code',
    type: 'admin',
    subject: 'Password Reset Code',
    description: 'Email sent to admin with password reset code',
    template: adminPasswordResetTemplate({ code: '123456' }),
    variables: ['code'],
    active: true
  },
  {
    name: 'Admin Two Factor Authentication',
    type: 'admin',
    subject: 'Your 2FA Verification Code',
    description: 'Email sent to admin with 2FA verification code',
    template: adminTwoFactorTemplate({ code: '123456' }),
    variables: ['code'],
    active: true
  },
  {
    name: 'Admin Password Reset Link',
    type: 'admin',
    subject: 'Password Reset Request',
    description: 'Email sent to admin with password reset link',
    template: adminPasswordResetLinkTemplate({ resetLink: 'https://example.com/reset-password?token=sample_token' }),
    variables: ['resetLink'],
    active: true
  },
  {
    name: 'User Order Confirmation',
    type: 'user',
    subject: 'Order Confirmation - Liquor Online',
    description: 'Email sent to users after completing an order',
    template: userOrderConfirmationTemplate(dummyOrder),
    variables: ['order'],
    active: true
  },
  {
    name: 'Newsletter Signup Confirmation',
    type: 'user',
    subject: 'Newsletter Subscription Confirmation',
    description: 'Email sent to users when they subscribe to the newsletter',
    template: `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Newsletter Subscription Confirmation</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
        }
        .header {
          background-color: #c0a483;
          color: white;
          padding: 20px;
          text-align: center;
        }
        .container {
          padding: 20px;
        }
        .footer {
          background-color: #f4f4f4;
          padding: 15px;
          text-align: center;
          font-size: 0.8em;
          color: #666;
        }
        .button {
          display: inline-block;
          background-color: #c0a483;
          color: white;
          text-decoration: none;
          padding: 10px 20px;
          border-radius: 4px;
          margin: 20px 0;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Thank You for Subscribing!</h1>
      </div>
      
      <div class="container">
        <p>Hello {{email}},</p>
        
        <p>Thank you for subscribing to our newsletter. We're excited to share our latest news, products, and exclusive offers with you.</p>
        
        <p>You'll start receiving updates from Liquor Online at the email address you provided.</p>
        
        <p>If you ever want to unsubscribe, you can click the unsubscribe link in any of our emails.</p>
        
        <p>Thank you,<br>The Liquor Online Team</p>
      </div>
      
      <div class="footer">
        <p>&copy; ${new Date().getFullYear()} Liquor Online. All rights reserved.</p>
        <p>This is an automated email, please do not reply.</p>
      </div>
    </body>
    </html>
    `,
    variables: ['email'],
    active: true
  }
];

/**
 * Ensures all required email templates exist in the database.
 * Checks for each template by name and only creates it if it doesn't exist.
 */
const ensureEmailTemplates = async () => {
  try {
    console.log('Checking for required email templates...');
    
    const templatePromises = standardTemplates.map(async (template) => {
      // Check if this template already exists
      const existingTemplate = await EmailTemplate.findOne({ name: template.name });
      
      if (!existingTemplate) {
        console.log(`Creating missing email template: ${template.name}`);
        await EmailTemplate.create(template);
        return `Template "${template.name}" created`;
      } else {
        return `Template "${template.name}" already exists`;
      }
    });
    
    const results = await Promise.all(templatePromises);
    console.log('Email template check completed:', results);
    
  } catch (error) {
    console.error('Error ensuring email templates exist:', error);
    // Don't throw error to avoid crashing server startup
  }
};

module.exports = ensureEmailTemplates; 