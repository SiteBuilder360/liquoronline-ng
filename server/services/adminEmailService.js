const nodemailer = require('nodemailer');
const crypto = require('crypto');
const dotenv = require('dotenv');
const path = require('path');
const { adminPasswordResetTemplate, adminTwoFactorTemplate } = require('../utils/emailTemplates');
const { EmailTemplate, SiteCustomization } = require('../models');

// Load environment variables from .env file based on NODE_ENV
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.local';
const result = dotenv.config({ path: path.resolve(__dirname, '../', envFile) });

// Fallback to default .env if specific file not found
if (result.error) {
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
}

// Check if required SMTP settings exist
if (!process.env.EMAIL_SMTP_USER || !process.env.EMAIL_SMTP_PASS || 
    !process.env.EMAIL_SMTP_HOST || !process.env.EMAIL_SMTP_PORT) {
  console.error('ERROR: SMTP settings missing in environment variables');
  console.error('Required variables: EMAIL_SMTP_USER, EMAIL_SMTP_PASS, EMAIL_SMTP_HOST, EMAIL_SMTP_PORT');
  process.exit(1);
}

// Email credentials from environment variables with fallbacks (same as working emailService.js)
const EMAIL_SMTP_USER = process.env.EMAIL_SMTP_USER || 'sameerh64h@gmail.com';
const EMAIL_SMTP_PASS = process.env.EMAIL_SMTP_PASS || 'jqeqcjbowjgkuabr';
const EMAIL_SMTP_HOST = process.env.EMAIL_SMTP_HOST || 'smtp.gmail.com';
const EMAIL_SMTP_PORT = process.env.EMAIL_SMTP_PORT || 465;
const EMAIL_SMTP_SECURE = process.env.EMAIL_SMTP_SECURE || true;

// Create reusable transporter object using SMTP transport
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
    console.error('[adminEmailService] SMTP connection error:', error);
  } else {
    console.log('[adminEmailService] Server is ready to send emails');
  }
});

// Generate a random reset token
const generateResetToken = () => {
  return crypto.randomBytes(20).toString('hex');
};

/**
 * Get the email logo from the database
 * @returns {Promise<Object>} - The email logo configuration or null if not found
 */
const getEmailLogo = async () => {
  try {
    console.log('[adminEmailService] Attempting to fetch email logo configuration');
    const logoConfig = await SiteCustomization.findOne({ section: 'email_logo', active: true });
    console.log(`[adminEmailService] Email logo config found: ${logoConfig ? 'Yes' : 'No'}`);
    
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
    console.error('[adminEmailService] Error fetching email logo:', error);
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
    console.log(`Attempting to fetch email template: "${templateName}"`);
    const template = await EmailTemplate.findOne({ name: templateName, active: true });
    console.log(`Template found: ${template ? 'Yes' : 'No'}`);
    if (!template) {
      console.log(`No active template found with name: "${templateName}"`);
    }
    return template;
  } catch (error) {
    console.error('Error fetching email template:', error);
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

// Send password reset email with code
const sendPasswordResetEmail = async (email, code) => { 
  try {
    // Try to use database template first
    try {
      console.log(`Attempting to send password reset email with code to ${email}`);
      return await sendTemplatedEmail({
        to: email,
        templateName: 'Admin Password Reset Code',
        variables: { code },
        subject: 'Password Reset Code'
      });
    } catch (templateError) {
      console.warn('Falling back to hardcoded template:', templateError.message);
      console.warn('Error details:', templateError);
      
      // Get email logo for fallback template
      const emailLogo = await getEmailLogo();
      
      // Generate the base template HTML
      let htmlContent = adminPasswordResetTemplate(code);
      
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
      
      // Fallback to hardcoded template
      const mailOptions = {
        from: EMAIL_SMTP_USER,
        to: email,
        subject: 'Password Reset Code',
        html: htmlContent
      };

      await transporter.sendMail(mailOptions);
    }
  } catch (error) {
    console.error('Error sending reset email:', error);
    throw new Error('Failed to send reset email');
  }
};

// Send 2FA verification code email
const sendTwoFactorVerificationEmail = async (email, code) => {
  try {
    // Try to use database template first
    try {
      return await sendTemplatedEmail({
        to: email,
        templateName: 'Admin Two Factor Authentication',
        variables: { code },
        subject: 'Your 2FA Verification Code'
      });
    } catch (templateError) {
      console.warn('Falling back to hardcoded template:', templateError.message);
      
      // Get email logo for fallback template
      const emailLogo = await getEmailLogo();
      
      // Generate the base template HTML
      let htmlContent = adminTwoFactorTemplate(code);
      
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
      
      // Fallback to hardcoded template
      const mailOptions = {
        from: EMAIL_SMTP_USER,
        to: email,
        subject: 'Your 2FA Verification Code',
        html: htmlContent
      };

      await transporter.sendMail(mailOptions);
    }
  } catch (error) {
    console.error('Error sending 2FA verification email:', error);
    throw new Error('Failed to send 2FA verification email');
  }
};

module.exports = {
  generateResetToken,
  sendPasswordResetEmail,
  sendTwoFactorVerificationEmail,
  sendTemplatedEmail
}; 