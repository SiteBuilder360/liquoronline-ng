/**
 * Discord Webhook Service
 * Handles sending notifications to Discord based on configured triggers
 */

const fetch = require('node-fetch');

/**
 * Send a notification to Discord webhook
 * @param {Object} data - Data to include in the webhook
 * @param {string} trigger - The trigger type (e.g., 'order.payment')
 * @returns {Promise<Object>} - Response from Discord API
 */
async function sendDiscordWebhook(data, trigger) {
  try {
    // Check if Discord webhook is configured and this trigger is enabled
    const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
    const configuredTriggers = process.env.DISCORD_WEBHOOK_TRIGGER || '';
    
    // If webhook URL isn't set or this trigger isn't enabled, return early
    if (!webhookUrl || !configuredTriggers.split(',').includes(trigger)) {
      console.log(`Discord webhook not sent: URL not configured or trigger "${trigger}" not enabled`);
      return null;
    }
    
    // Default webhook data
    let webhookData = {
      content: `Notification: ${trigger}`,
      embeds: [{
        title: 'Event Triggered',
        description: `Trigger: ${trigger}`,
        color: 5814783, // Blue color
        fields: []
      }]
    };
    
    // Customize webhook based on trigger type
    if (trigger === 'order.payment') {
      // Format order payment webhook
      webhookData = {
        content: '🛒 New Order Payment Received',
        embeds: [{
          title: 'Order Payment Processed',
          description: `A new order has been placed and payment processed successfully.`,
          color: 3066993, // Green color
          fields: [
            {
              name: 'Order ID',
              value: data.orderId || 'Unknown',
              inline: true
            },
            {
              name: 'Customer',
              value: data.customerName || 'Unknown',
              inline: true
            },
            {
              name: 'Amount',
              value: data.total ? `$${data.total.toFixed(2)}` : 'Unknown',
              inline: true
            },
            {
              name: 'Items',
              value: data.itemCount ? `${data.itemCount} item(s)` : 'Unknown',
              inline: true
            },
            {
              name: 'Payment Method',
              value: data.paymentMethod || 'Unknown',
              inline: true
            },
            {
              name: 'Status',
              value: data.status || 'Processing',
              inline: true
            }
          ],
          timestamp: new Date().toISOString()
        }]
      };
    }
    
    // Send the webhook
    console.log(`Sending Discord webhook for trigger: ${trigger}`);
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(webhookData)
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Discord webhook failed: ${response.status} ${errorText}`);
    }
    
    console.log(`Discord webhook sent successfully for trigger: ${trigger}`);
    
    // Handle Discord's possible responses - it may return 204 No Content with empty body
    if (response.status === 204) {
      return { success: true };
    } else {
      return response.status === 204 ? { success: true } : await response.json();
    }
  } catch (error) {
    console.error('Error sending Discord webhook:', error);
    return null;
  }
}

module.exports = { sendDiscordWebhook }; 