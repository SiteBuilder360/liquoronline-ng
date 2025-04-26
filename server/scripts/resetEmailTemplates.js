/**
 * Reset script for email templates
 * Run this script to clear and reseed email templates
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const { EmailTemplate } = require('../models');
const { 
  adminPasswordResetTemplate, 
  adminTwoFactorTemplate, 
  adminPasswordResetLinkTemplate,
  userOrderConfirmationTemplate 
} = require('../utils/emailTemplates');

// Load environment variables based on NODE_ENV
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.local';
const envPath = path.resolve(__dirname, '../', envFile);

// Try loading the specific env file first
if (fs.existsSync(envPath)) {
  console.log(`Loading environment from ${envFile}`);
  dotenv.config({ path: envPath });
} else {
  // Fallback to default .env
  console.log('Loading environment from .env');
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
}

// Get MongoDB URI from environment variables or use a default
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/liquoronline';

// Connect to MongoDB
const connectDB = async () => {
  try {
    console.log('Connecting to MongoDB...');
    console.log(`Using MongoDB URI: ${MONGODB_URI.replace(/\/\/([^:]+):[^@]+@/, '//***:***@')}`); // Hide credentials in logs
    
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Create a dummy order object for the template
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

// Define the email templates
const initialTemplates = [
  {
    name: 'Admin Password Reset Code',
    type: 'admin',
    subject: 'Password Reset Code',
    description: 'Email sent to admin with password reset code',
    template: `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Password Reset Code</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
        }
        .header {
          background-color: #4a1e6c;
          color: white;
          padding: 20px;
          text-align: center;
        }
        .container {
          padding: 20px;
        }
        .code {
          font-size: 24px;
          font-weight: bold;
          text-align: center;
          margin: 30px 0;
          padding: 15px;
          background-color: #f4f4f4;
          border-radius: 5px;
          letter-spacing: 5px;
        }
        .footer {
          background-color: #f4f4f4;
          padding: 15px;
          text-align: center;
          font-size: 0.8em;
          color: #666;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Password Reset</h1>
      </div>
      
      <div class="container">
        <p>Hello,</p>
        
        <p>We received a request to reset your password for the Liquor Online Admin Panel. Please use the code below to complete the password reset process:</p>
        
        <div class="code">{{code}}</div>
        
        <p>This code will expire in 15 minutes.</p>
        
        <p>If you did not request a password reset, please ignore this email or contact support if you have concerns.</p>
        
        <p>Thank you,<br>The Liquor Online Team</p>
      </div>
      
      <div class="footer">
        <p>&copy; ${new Date().getFullYear()} Liquor Online. All rights reserved.</p>
        <p>This is an automated email, please do not reply.</p>
      </div>
    </body>
    </html>
    `,
    variables: ['code'],
    active: true
  },
  {
    name: 'Admin Two Factor Authentication',
    type: 'admin',
    subject: 'Your 2FA Verification Code',
    description: 'Email sent to admin with 2FA verification code',
    template: `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>2FA Verification Code</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
        }
        .header {
          background-color: #4a1e6c;
          color: white;
          padding: 20px;
          text-align: center;
        }
        .container {
          padding: 20px;
        }
        .code {
          font-size: 24px;
          font-weight: bold;
          text-align: center;
          margin: 30px 0;
          padding: 15px;
          background-color: #f4f4f4;
          border-radius: 5px;
          letter-spacing: 5px;
        }
        .footer {
          background-color: #f4f4f4;
          padding: 15px;
          text-align: center;
          font-size: 0.8em;
          color: #666;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Two-Factor Authentication</h1>
      </div>
      
      <div class="container">
        <p>Hello,</p>
        
        <p>You're receiving this email because you're attempting to log in to the Liquor Online Admin Panel. Please use the following verification code to complete your login:</p>
        
        <div class="code">{{code}}</div>
        
        <p>This code will expire in 10 minutes.</p>
        
        <p>If you did not attempt to log in, please change your password immediately and contact support.</p>
        
        <p>Thank you,<br>The Liquor Online Team</p>
      </div>
      
      <div class="footer">
        <p>&copy; ${new Date().getFullYear()} Liquor Online. All rights reserved.</p>
        <p>This is an automated email, please do not reply.</p>
      </div>
    </body>
    </html>
    `,
    variables: ['code'],
    active: true
  },
  {
    name: 'Admin Password Reset Link',
    type: 'admin',
    subject: 'Password Reset Request',
    description: 'Email sent to admin with password reset link',
    template: `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Password Reset</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
        }
        .header {
          background-color: #4a1e6c;
          color: white;
          padding: 20px;
          text-align: center;
        }
        .container {
          padding: 20px;
        }
        .button {
          display: inline-block;
          background-color: #4a1e6c;
          color: white;
          text-decoration: none;
          padding: 12px 25px;
          margin: 20px 0;
          border-radius: 5px;
          font-weight: bold;
        }
        .footer {
          background-color: #f4f4f4;
          padding: 15px;
          text-align: center;
          font-size: 0.8em;
          color: #666;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Password Reset</h1>
      </div>
      
      <div class="container">
        <p>Hello,</p>
        
        <p>We received a request to reset your password for the Liquor Online Admin Panel. Click the button below to reset your password:</p>
        
        <p style="text-align: center;">
          <a href="{{resetUrl}}" class="button">Reset Password</a>
        </p>
        
        <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
        <p>{{resetUrl}}</p>
        
        <p>This link will expire in 15 minutes.</p>
        
        <p>If you did not request a password reset, please ignore this email or contact support if you have concerns.</p>
        
        <p>Thank you,<br>The Liquor Online Team</p>
      </div>
      
      <div class="footer">
        <p>&copy; ${new Date().getFullYear()} Liquor Online. All rights reserved.</p>
        <p>This is an automated email, please do not reply.</p>
      </div>
    </body>
    </html>
    `,
    variables: ['resetUrl'],
    active: true
  },
  {
    // Also add Admin Password Reset as duplicate of Admin Password Reset Link for compatibility
    name: 'Admin Password Reset',
    type: 'admin',
    subject: 'Password Reset Request',
    description: 'Email sent to admin with password reset link (compatibility)',
    template: `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Password Reset</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
        }
        .header {
          background-color: #4a1e6c;
          color: white;
          padding: 20px;
          text-align: center;
        }
        .container {
          padding: 20px;
        }
        .button {
          display: inline-block;
          background-color: #4a1e6c;
          color: white;
          text-decoration: none;
          padding: 12px 25px;
          margin: 20px 0;
          border-radius: 5px;
          font-weight: bold;
        }
        .footer {
          background-color: #f4f4f4;
          padding: 15px;
          text-align: center;
          font-size: 0.8em;
          color: #666;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Password Reset</h1>
      </div>
      
      <div class="container">
        <p>Hello,</p>
        
        <p>We received a request to reset your password for the Liquor Online Admin Panel. Click the button below to reset your password:</p>
        
        <p style="text-align: center;">
          <a href="{{resetUrl}}" class="button">Reset Password</a>
        </p>
        
        <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
        <p>{{resetUrl}}</p>
        
        <p>This link will expire in 15 minutes.</p>
        
        <p>If you did not request a password reset, please ignore this email or contact support if you have concerns.</p>
        
        <p>Thank you,<br>The Liquor Online Team</p>
      </div>
      
      <div class="footer">
        <p>&copy; ${new Date().getFullYear()} Liquor Online. All rights reserved.</p>
        <p>This is an automated email, please do not reply.</p>
      </div>
    </body>
    </html>
    `,
    variables: ['resetUrl'],
    active: true
  },
  {
    name: 'Order Confirmation',
    type: 'user',
    subject: 'Order Confirmation',
    description: 'Email sent to user after successful order',
    template: `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Order Confirmation</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
        }
        .header {
          background-color: #4a1e6c;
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
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 15px;
        }
        th, td {
          padding: 10px;
          border-bottom: 1px solid #ddd;
        }
        th {
          background-color: #f4f4f4;
          text-align: left;
        }
        .order-summary {
          margin-top: 20px;
          background-color: #f9f9f9;
          padding: 15px;
        }
        .order-total {
          font-weight: bold;
          font-size: 1.1em;
        }
        .shipping-info {
          margin-top: 20px;
          background-color: #f9f9f9;
          padding: 15px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Order Confirmation</h1>
      </div>
      
      <div class="container">
        <p>Dear {{firstName}},</p>
        
        <p>Thank you for your order! We're pleased to confirm that we've received your order and it's being processed.</p>
        
        <div style="background-color: #f9f9f9; padding: 15px; margin: 20px 0;">
          <p><strong>Order Number:</strong> {{orderId}}</p>
          <p><strong>Order Date:</strong> {{orderDate}}</p>
          <p><strong>Order Status:</strong> {{orderStatus}}</p>
        </div>
        
        <h2>Order Details</h2>
        
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th style="text-align: center;">Quantity</th>
              <th style="text-align: right;">Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            {{items}}
          </tbody>
        </table>
        
        <div class="order-summary">
          <p><strong>Subtotal:</strong> $\{{subtotal}}</p>
          <p><strong>Shipping:</strong> $\{{shipping}}</p>
          <p><strong>Tax:</strong> $\{{tax}}</p>
          <p class="order-total"><strong>Total:</strong> $\{{total}}</p>
        </div>
        
        <div class="shipping-info">
          <h3>Shipping Information</h3>
          <p>{{customerName}}</p>
          <p>{{street}}</p>
          <p>{{city}}, {{state}} {{zipCode}}</p>
          <p>{{country}}</p>
          <p><strong>Shipping Method:</strong> {{shippingMethod}}</p>
        </div>
        
        <p>If you have any questions about your order, please contact our customer service team.</p>
        
        <p>Thank you for shopping with us!</p>
        
        <p>Sincerely,<br>The Liquor Online Team</p>
      </div>
      
      <div class="footer">
        <p>&copy; ${new Date().getFullYear()} Liquor Online. All rights reserved.</p>
        <p>This is an automated email, please do not reply.</p>
      </div>
    </body>
    </html>
    `,
    variables: [
      'firstName', 
      'orderId', 
      'orderDate', 
      'orderStatus', 
      'items', 
      'subtotal', 
      'shipping', 
      'tax', 
      'total', 
      'customerName', 
      'street', 
      'city', 
      'state', 
      'zipCode', 
      'country', 
      'shippingMethod'
    ],
    active: true
  }
];

// Reset email templates
const resetTemplates = async () => {
  try {
    // Connect to database
    await connectDB();
    
    // Get existing templates
    const existingTemplates = await EmailTemplate.find();
    console.log('Found existing templates:', existingTemplates.map(t => t.name));
    
    // Delete all templates
    await EmailTemplate.deleteMany({});
    console.log('Cleared existing email templates');
    
    // Insert templates
    const insertedTemplates = await EmailTemplate.insertMany(initialTemplates);
    console.log(`Seeded ${insertedTemplates.length} email templates:`);
    insertedTemplates.forEach(t => console.log(`- ${t.name} (${t.type})`));
    
    // Success message
    console.log('Email templates reset successfully! 🎉');
    
    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('MongoDB disconnected');
    
    process.exit(0);
  } catch (error) {
    console.error('Error resetting templates:', error);
    process.exit(1);
  }
};

// Run the reset function
resetTemplates(); 