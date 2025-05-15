# Email Templates Loader

## Overview

This feature automatically loads essential email templates into the database when the server starts. The loader ensures that all necessary email templates are available without modifying any existing templates.

## Files

- `loadEmailTemplatesOnStartup.js`: The main script that checks and creates email templates if they don't exist.
- `seedEmailTemplates.js`: A standalone script that can be run manually to populate the database with initial email templates.
- `resetEmailTemplates.js`: A standalone script that will remove all existing email templates and replace them with fresh ones.

## How It Works

When the server starts:

1. The system connects to the MongoDB database.
2. The `ensureEmailTemplates()` function is called from `loadEmailTemplatesOnStartup.js`.
3. The script checks if each standard template exists in the database by name.
4. If a template is missing, it creates it with default content.
5. Existing templates are not modified or overwritten.

## Standard Templates

The following templates are considered essential and will be created if missing:

1. **Admin Password Reset Code**: Email with verification code for admin password reset.
2. **Admin Two Factor Authentication**: Email with 2FA code for admin login.
3. **Admin Password Reset Link**: Email with password reset link for admins.
4. **User Order Confirmation**: Email sent to users after completing an order.

## Manual Operations

For complete control over email templates, you can use:

- `node server/scripts/seedEmailTemplates.js` - Add templates without removing existing ones
- `node server/scripts/resetEmailTemplates.js` - Remove all templates and add fresh ones

## Customizing Templates

You can customize any template through the admin interface. The automatic loader will not overwrite your customizations because it only creates templates that don't already exist in the database. 