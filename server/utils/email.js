const nodemailer = require('nodemailer');
const { adminPasswordResetLinkTemplate } = require('./emailTemplates');
const { EmailTemplate } = require('../models');

// Check if required SMTP settings exist
if (!process.env.EMAIL_SMTP_USER || !process.env.EMAIL_SMTP_PASS || 
    !process.env.EMAIL_SMTP_HOST || !process.env.EMAIL_SMTP_PORT) {
  console.error('ERROR: SMTP settings missing in environment variables');
  console.error('Required variables: EMAIL_SMTP_USER, EMAIL_SMTP_PASS, EMAIL_SMTP_HOST, EMAIL_SMTP_PORT');
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SMTP_HOST,
  port: parseInt(process.env.EMAIL_SMTP_PORT),
  secure: process.env.EMAIL_SMTP_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_SMTP_USER,
    pass: process.env.EMAIL_SMTP_PASS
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

/**
 * Get an email template from the database by name
 * @param {string} templateName - The name of the template to retrieve
 * @returns {Promise<Object>} - The template object or null if not found
 */
const getEmailTemplate = async (templateName) => {
  try {
    console.log(`[email.js] Attempting to fetch email template: "${templateName}"`);
    const template = await EmailTemplate.findOne({ name: templateName, active: true });
    console.log(`[email.js] Template found: ${template ? 'Yes' : 'No'}`);
    if (!template) {
      console.log(`[email.js] No active template found with name: "${templateName}"`);
    }
    return template;
  } catch (error) {
    console.error('[email.js] Error fetching email template:', error);
    return null;
  }
};

/**
 * Process a template with variables
 * @param {string} template - The HTML template string
 * @param {Object} variables - Object with variable values
 * @returns {string} - Processed template with variables replaced
 */
const processTemplate = (template, variables) => {
  if (!template) return '';
  
  let processedTemplate = template;
  
  // Replace all variables in the template
  Object.keys(variables).forEach(key => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    processedTemplate = processedTemplate.replace(regex, variables[key]);
  });
  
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
    
    // Process template with variables
    const htmlContent = processTemplate(templateData.template, variables);
    
    // Use template subject if not overridden
    const emailSubject = subject || templateData.subject;
    
    // Mail options
    const mailOptions = {
      from: process.env.EMAIL_SMTP_USER,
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

const sendResetPasswordEmail = async (email, token) => {
  try {
    const resetUrl = `${process.env.CLIENT_URL}/admin/reset-password/${token}`;
    
    console.log(`[email.js] Attempting to send reset password email to ${email}`);
    console.log(`[email.js] Reset URL: ${resetUrl}`);
    
    // Try to use database template first
    try {
      // First try "Admin Password Reset Link" template name
      try {
        return await sendTemplatedEmail({
          to: email,
          templateName: 'Admin Password Reset Link',
          variables: { resetUrl },
          subject: 'Password Reset Request'
        });
      } catch (firstError) {
        console.warn('[email.js] Failed with "Admin Password Reset Link", trying "Admin Password Reset"');
        
        // Fallback to "Admin Password Reset" template name for compatibility
        return await sendTemplatedEmail({
          to: email,
          templateName: 'Admin Password Reset',
          variables: { resetUrl },
          subject: 'Password Reset Request'
        });
      }
    } catch (templateError) {
      console.warn('[email.js] Falling back to hardcoded template:', templateError.message);
      console.warn('[email.js] Error details:', templateError);
      
      // Fallback to hardcoded template
      const mailOptions = {
        from: process.env.EMAIL_SMTP_USER,
        to: email,
        subject: 'Password Reset Request',
        html: adminPasswordResetLinkTemplate(resetUrl)
      };

      await transporter.sendMail(mailOptions);
      return true;
    }
  } catch (error) {
    console.error('[email.js] Error sending reset password email:', error);
    return false;
  }
};

module.exports = {
  sendResetPasswordEmail,
  sendTemplatedEmail
}; 