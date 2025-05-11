/**
 * Email Templates
 * This file contains hard-coded email templates for fallback when database templates aren't available
 */

/**
 * Generate HTML for the user order confirmation email
 * @param {Object} orderData - Order data object
 * @returns {string} - HTML email template
 */
const userOrderConfirmationTemplate = (orderData) => {
  // Format the order items
  const itemsList = orderData.items.map(item => 
    `<tr>
      <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">$${(item.salePrice || item.price).toFixed(2)}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">$${((item.salePrice || item.price) * item.quantity).toFixed(2)}</td>
    </tr>`
  ).join('');

  return `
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
        }
        th {
          background-color: #f4f4f4;
          padding: 10px;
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
        <p>Dear ${orderData.customerInfo.firstName},</p>
        
        <p>Thank you for your order! We're pleased to confirm that we've received your order and it's being processed.</p>
        
        <div style="background-color: #f9f9f9; padding: 15px; margin: 20px 0;">
          <p><strong>Order Number:</strong> ${orderData.orderId}</p>
          <p><strong>Order Date:</strong> ${new Date(orderData.createdAt).toLocaleString()}</p>
          <p><strong>Order Status:</strong> ${orderData.status}</p>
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
            ${itemsList}
          </tbody>
        </table>
        
        <div class="order-summary">
          <p><strong>Subtotal:</strong> $${orderData.subtotal.toFixed(2)}</p>
          <p><strong>Shipping:</strong> $${orderData.shippingCost.toFixed(2)}</p>
          <p><strong>Tax:</strong> $${orderData.tax.toFixed(2)}</p>
          <p class="order-total"><strong>Total:</strong> $${orderData.total.toFixed(2)}</p>
        </div>
        
        <div class="shipping-info">
          <h3>Shipping Information</h3>
          <p>${orderData.customerInfo.firstName} ${orderData.customerInfo.lastName}</p>
          <p>${orderData.customerInfo.address.street}</p>
          <p>${orderData.customerInfo.address.city}, ${orderData.customerInfo.address.state} ${orderData.customerInfo.address.zipCode}</p>
          <p>${orderData.customerInfo.address.country}</p>
          <p><strong>Shipping Method:</strong> ${orderData.shippingMethod}</p>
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
  `;
};

/**
 * Generate HTML for the admin password reset email with code
 * @param {string} code - The password reset code
 * @returns {string} - HTML email template
 */
const adminPasswordResetTemplate = (code) => {
  return `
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
        
        <div class="code">${code}</div>
        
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
  `;
};

/**
 * Generate HTML for the admin password reset email with link
 * @param {string} resetUrl - The password reset URL
 * @returns {string} - HTML email template
 */
const adminPasswordResetLinkTemplate = (resetUrl) => {
  return `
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
          <a href="${resetUrl}" class="button">Reset Password</a>
        </p>
        
        <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
        <p>${resetUrl}</p>
        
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
  `;
};

/**
 * Generate HTML for the admin two-factor authentication email
 * @param {string} code - The 2FA verification code
 * @returns {string} - HTML email template
 */
const adminTwoFactorTemplate = (code) => {
  return `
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
        
        <div class="code">${code}</div>
        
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
  `;
};

// Template for email login link
const emailLoginLinkTemplate = (loginUrl, expirationMinutes = 30) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Login Link</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        line-height: 1.6;
        color: #333;
        max-width: 600px;
        margin: 0 auto;
        padding: 20px;
      }
      .logo {
        text-align: center;
        margin-bottom: 20px;
      }
      .content {
        background-color: #f9f9f9;
        border: 1px solid #e0e0e0;
        border-radius: 5px;
        padding: 20px;
      }
      .btn {
        display: inline-block;
        background-color: #c0a483;
        color: white;
        text-decoration: none;
        padding: 10px 20px;
        border-radius: 4px;
        margin: 20px 0;
        font-weight: bold;
      }
      .expiry {
        font-size: 0.9em;
        color: #777;
        margin-top: 15px;
      }
      .footer {
        margin-top: 20px;
        font-size: 0.8em;
        color: #777;
        text-align: center;
      }
    </style>
  </head>
  <body>
    <div class="logo">
      <h2>Liquor Online</h2>
    </div>
    <div class="content">
      <h3>Your Login Link</h3>
      <p>You requested a simple way to sign in to your Liquor Online account. Click the button below to login:</p>
      
      <div style="text-align: center;">
        <a href="${loginUrl}" class="btn">Login to Your Account</a>
      </div>
      
      <p>If you didn't request this link, you can safely ignore this email. Your account security hasn't been compromised.</p>
      
      <p class="expiry">This link will expire in ${expirationMinutes} minutes for security reasons.</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} Liquor Online. All rights reserved.</p>
      <p>Questions? Contact our support team.</p>
    </div>
  </body>
  </html>
  `;
};

module.exports = {
  userOrderConfirmationTemplate,
  adminPasswordResetTemplate,
  adminPasswordResetLinkTemplate,
  adminTwoFactorTemplate,
  emailLoginLinkTemplate
}; 