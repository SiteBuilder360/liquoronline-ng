const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
const path = require('path');
const { userOrderConfirmationTemplate, adminPasswordResetLinkTemplate } = require('./emailTemplates');
const { EmailTemplate, SiteCustomization } = require('../models');

// Load environment variables from .env file based on NODE_ENV
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.local';
const result = dotenv.config({ path: path.resolve(__dirname, '../', envFile) });

// Fallback to default .env if specific file not found
if (result.error) {
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
}

// Log environment variables (password partially hidden for security)
console.log('Email config:', {
  user: process.env.EMAIL_SMTP_USER,
  pass: process.env.EMAIL_SMTP_PASS ? 'Password exists' : 'Password missing'
});

// Gmail credentials
const EMAIL_SMTP_USER = process.env.EMAIL_SMTP_USER || 'sameerh64h@gmail.com';
const EMAIL_SMTP_PASS = process.env.EMAIL_SMTP_PASS || 'jqeqcjbowjgkuabr';
const EMAIL_SMTP_HOST = process.env.EMAIL_SMTP_HOST || 'smtp.gmail.com';
const EMAIL_SMTP_PORT = process.env.EMAIL_SMTP_PORT || 465;
const EMAIL_SMTP_SECURE = process.env.EMAIL_SMTP_SECURE || true;

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: EMAIL_SMTP_HOST,
  port: EMAIL_SMTP_PORT,
  secure: EMAIL_SMTP_SECURE, // true for 465, false for other ports
  auth: {
    user: EMAIL_SMTP_USER,
    pass: EMAIL_SMTP_PASS
  },
  // Add timeout and connection settings
  connectionTimeout: 60000, // 60 seconds
  greetingTimeout: 30000,   // 30 seconds
  socketTimeout: 60000,     // 60 seconds
  // Pool settings to prevent connection issues
  pool: true,
  maxConnections: 5,
  maxMessages: 10
});

// Verify connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('SMTP connection error:', error);
  } else {
    console.log('Server is ready to send emails');
  }
});

/**
 * Get the email logo from the database
 * @returns {Promise<Object>} - The email logo configuration or null if not found
 */
const getEmailLogo = async () => {
  try {
    console.log('[emailService] Attempting to fetch email logo configuration');
    const logoConfig = await SiteCustomization.findOne({ section: 'email_logo', active: true });
    console.log(`[emailService] Email logo config found: ${logoConfig ? 'Yes' : 'No'}`);
    
    if (logoConfig && logoConfig.content && logoConfig.content.imageUrl) {
      return {
        imageUrl: logoConfig.content.imageUrl,
        alt: logoConfig.content.alt || 'Email Logo',
        width: logoConfig.content.width || 150,
        height: logoConfig.content.height || 60
      };
    }
    
    return null;
  } catch (error) {
    console.error('[emailService] Error fetching email logo:', error);
    return null;
  }
};

/**
 * Get an email template from the database by name
 * @param {string} templateName - The name of the template to retrieve
 * @returns {Promise<Object>} - The template object or null if not found
 */
const getEmailTemplate = async (templateName) => {
  try {
    console.log(`[emailService] Attempting to fetch email template: "${templateName}"`);
    const template = await EmailTemplate.findOne({ name: templateName, active: true });
    console.log(`[emailService] Template found: ${template ? 'Yes' : 'No'}`);
    if (!template) {
      console.log(`[emailService] No active template found with name: "${templateName}"`);
    }
    return template;
  } catch (error) {
    console.error('[emailService] Error fetching email template:', error);
    return null;
  }
};

/**
 * Process a template with variables
 * @param {string} template - The HTML template string
 * @param {Object} variables - Object with variable values
 * @param {Object} emailLogo - Email logo configuration
 * @returns {string} - Processed template with variables replaced
 */
const processTemplate = (template, variables, emailLogo = null) => {
  if (!template) return '';
  
  let processedTemplate = template;
  
  // Replace all variables in the template
  Object.keys(variables).forEach(key => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    processedTemplate = processedTemplate.replace(regex, variables[key]);
  });
  
  // Add email logo if available
  if (emailLogo && emailLogo.imageUrl) {
    const logoHtml = `<img src="${emailLogo.imageUrl}" alt="${emailLogo.alt}" width="${emailLogo.width}" height="${emailLogo.height}" style="display: block; margin: 0 auto 20px auto;" />`;
    
    // Replace {{emailLogo}} placeholder if it exists, otherwise add at the beginning
    if (processedTemplate.includes('{{emailLogo}}')) {
      processedTemplate = processedTemplate.replace(/{{emailLogo}}/g, logoHtml);
    } else {
      // Add logo at the beginning of the email body (after opening body tag if it exists)
      if (processedTemplate.includes('<body')) {
        processedTemplate = processedTemplate.replace(/(<body[^>]*>)/i, `$1\n${logoHtml}`);
      } else {
        processedTemplate = logoHtml + processedTemplate;
      }
    }
  } else {
    // Remove {{emailLogo}} placeholder if no logo is configured
    processedTemplate = processedTemplate.replace(/{{emailLogo}}/g, '');
  }
  
  return processedTemplate;
};

/**
 * Send an email using a template from the database
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email address
 * @param {string} options.templateName - Name of the template in the database
 * @param {Object} options.variables - Variables to replace in the template
 * @param {string} options.subject - Optional subject (uses template subject if not provided)
 * @returns {Promise} - Promise that resolves when email is sent
 */
const sendTemplatedEmail = async (options) => {
  try {
    const { to, templateName, variables = {}, subject = null } = options;
    
    // Get template from database
    const templateData = await getEmailTemplate(templateName);
    
    if (!templateData) {
      throw new Error(`Email template "${templateName}" not found or inactive`);
    }
    
    // Get email logo configuration
    const emailLogo = await getEmailLogo();
    
    // Process template with variables and logo
    const htmlContent = processTemplate(templateData.template, variables, emailLogo);
    
    // Use template subject if not overridden
    const emailSubject = subject || templateData.subject;
    
    // Mail options
    const mailOptions = {
      from: EMAIL_SMTP_USER,
      to,
      subject: emailSubject,
      html: htmlContent
    };
    
    // Send email
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent using template "${templateName}":`, info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending templated email:', error);
    throw error;
  }
};

/**
 * Send order confirmation email
 * @param {Object} orderData - The order data
 * @returns {Promise} - Promise that resolves when email is sent
 */
const sendOrderConfirmation = async (orderData) => {
  try {
    // Try to use database template first
    try {
      return await sendTemplatedEmail({
        to: orderData.customerInfo.email,
        templateName: 'Order Confirmation',
        variables: {
          firstName: orderData.customerInfo.firstName,
          orderId: orderData.orderId,
          orderDate: new Date(orderData.createdAt).toLocaleString(),
          orderStatus: orderData.status,
          items: generateItemsHtml(orderData.items),
          subtotal: orderData.subtotal.toFixed(2),
          shipping: orderData.shippingCost.toFixed(2),
          tax: orderData.tax.toFixed(2),
          total: orderData.total.toFixed(2),
          customerName: `${orderData.customerInfo.firstName} ${orderData.customerInfo.lastName}`,
          street: orderData.customerInfo.address.street,
          city: orderData.customerInfo.address.city,
          state: orderData.customerInfo.address.state,
          zipCode: orderData.customerInfo.address.zipCode,
          country: orderData.customerInfo.address.country,
          shippingMethod: orderData.shippingMethod
        },
        subject: `Order Confirmation - ${orderData.orderId}`
      });
    } catch (templateError) {
      console.warn('Falling back to hardcoded template:', templateError.message);
      
      // Get email logo for fallback template
      const emailLogo = await getEmailLogo();
      
      // Generate the base template HTML
      let htmlContent = userOrderConfirmationTemplate(orderData);
      
      // Add email logo to the fallback template
      if (emailLogo && emailLogo.imageUrl) {
        const logoHtml = `<img src="${emailLogo.imageUrl}" alt="${emailLogo.alt}" width="${emailLogo.width}" height="${emailLogo.height}" style="display: block; margin: 0 auto 20px auto;" />`;
        
        // Add logo at the beginning of the email body
        if (htmlContent.includes('<body')) {
          htmlContent = htmlContent.replace(/(<body[^>]*>)/i, `$1\n${logoHtml}`);
        } else {
          htmlContent = logoHtml + htmlContent;
        }
      }
      
      // Use the existing code as fallback
      const mailOptions = {
        from: EMAIL_SMTP_USER,
        to: orderData.customerInfo.email,
        subject: `Order Confirmation - ${orderData.orderId}`,
        html: htmlContent
      };
      
      // Send email
      const info = await transporter.sendMail(mailOptions);
      console.log('Order confirmation email sent (fallback):', info.messageId);
      return info;
    }
  } catch (error) {
    console.error('Error sending order confirmation email:', error);
    throw error;
  }
};

// Helper function to generate HTML for items in an order
const generateItemsHtml = (items) => {
  return items.map(item => 
    `<tr>
      <td>${item.name}</td>
      <td style="text-align: center;">${item.quantity}</td>
      <td style="text-align: right;">$${(item.salePrice || item.price).toFixed(2)}</td>
      <td style="text-align: right;">$${((item.salePrice || item.price) * item.quantity).toFixed(2)}</td>
    </tr>`
  ).join('');
};

/**
 * Send a direct email without using templates
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Email subject
 * @param {string} options.html - HTML content of the email
 * @param {string} options.text - Plain text content (optional)
 * @returns {Promise} - Promise that resolves when email is sent
 */
const sendEmail = async (options) => {
  try {
    const { to, subject, html, text } = options;
    
    if (!to || !subject || !html) {
      throw new Error('Missing required email parameters');
    }
    
    // Get email logo and add it to the HTML content
    const emailLogo = await getEmailLogo();
    let finalHtmlContent = html;
    
    // Add email logo if available
    if (emailLogo && emailLogo.imageUrl) {
      const logoHtml = `<img src="${emailLogo.imageUrl}" alt="${emailLogo.alt}" width="${emailLogo.width}" height="${emailLogo.height}" style="display: block; margin: 0 auto 20px auto;" />`;
      
      // Replace {{emailLogo}} placeholder if it exists, otherwise add at the beginning
      if (finalHtmlContent.includes('{{emailLogo}}')) {
        finalHtmlContent = finalHtmlContent.replace(/{{emailLogo}}/g, logoHtml);
      } else {
        // Add logo at the beginning of the email body (after opening body tag if it exists)
        if (finalHtmlContent.includes('<body')) {
          finalHtmlContent = finalHtmlContent.replace(/(<body[^>]*>)/i, `$1\n${logoHtml}`);
        } else {
          finalHtmlContent = logoHtml + finalHtmlContent;
        }
      }
    } else {
      // Remove {{emailLogo}} placeholder if no logo is configured
      finalHtmlContent = finalHtmlContent.replace(/{{emailLogo}}/g, '');
    }
    
    // Mail options
    const mailOptions = {
      from: EMAIL_SMTP_USER,
      to,
      subject,
      html: finalHtmlContent,
      text
    };
    
    // Send email
    const info = await transporter.sendMail(mailOptions);
    console.log(`Direct email sent to ${to}:`, info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending direct email:', error);
    throw error;
  }
};

// Function to send password reset email
const sendPasswordResetEmail = async (email, resetToken) => {
  try {
    const resetUrl = `${process.env.CLIENT_URL}/admin/reset-password/${resetToken}`;
    
    console.log(`[emailService] Attempting to send password reset email with LINK to ${email}`);
    console.log(`[emailService] Reset URL: ${resetUrl}`);
    
    // Try to use database template first
    try {
      // First try "Admin Password Reset Link" template name
      try {
        return await sendTemplatedEmail({
          to: email,
          templateName: 'Admin Password Reset Link',
          variables: {
            resetUrl
          },
          subject: 'Password Reset Request'
        });
      } catch (firstError) {
        console.warn('[emailService] Failed with "Admin Password Reset Link", trying "Admin Password Reset"');
        
        // Fallback to "Admin Password Reset" template name for compatibility
        return await sendTemplatedEmail({
          to: email,
          templateName: 'Admin Password Reset',
          variables: {
            resetUrl
          },
          subject: 'Password Reset Request'
        });
      }
    } catch (templateError) {
      console.warn('[emailService] Falling back to hardcoded template:', templateError.message);
      console.warn('[emailService] Error details:', templateError);
      
      // Get email logo for fallback template
      const emailLogo = await getEmailLogo();
      
      // Generate the base template HTML
      let htmlContent = adminPasswordResetLinkTemplate(resetUrl);
      
      // Add email logo to the fallback template
      if (emailLogo && emailLogo.imageUrl) {
        const logoHtml = `<img src="${emailLogo.imageUrl}" alt="${emailLogo.alt}" width="${emailLogo.width}" height="${emailLogo.height}" style="display: block; margin: 0 auto 20px auto;" />`;
        
        // Add logo at the beginning of the email body
        if (htmlContent.includes('<body')) {
          htmlContent = htmlContent.replace(/(<body[^>]*>)/i, `$1\n${logoHtml}`);
        } else {
          htmlContent = logoHtml + htmlContent;
        }
      }
      
      // Use the existing code as fallback
      const mailOptions = {
        from: EMAIL_SMTP_USER,
        to: email,
        subject: 'Password Reset Request',
        html: htmlContent
      };
      
      await transporter.sendMail(mailOptions);
      return true;
    }
  } catch (error) {
    console.error('[emailService] Error sending password reset email:', error);
    return false;
  }
};

module.exports = {
  sendOrderConfirmation,
  sendPasswordResetEmail,
  sendTemplatedEmail,
  getEmailTemplate,
  getEmailLogo,
  processTemplate,
  sendEmail
}; 