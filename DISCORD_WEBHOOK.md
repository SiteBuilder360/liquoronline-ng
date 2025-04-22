# Discord Webhook Integration

This document explains how to configure and use the Discord webhook functionality in the Liquor Online application.

## Overview

The application can send notifications to a Discord channel when specific events occur, such as when a new order is placed. This is useful for monitoring orders and other important activities in real-time.

## Configuration

To enable Discord webhook notifications, add the following variables to your server's `.env` file:

```
# Discord Webhook Configuration
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/your-webhook-url
DISCORD_WEBHOOK_TRIGGER=order.payment
```

### Environment Variables

- **DISCORD_WEBHOOK_URL**: The full Discord webhook URL for your channel
- **DISCORD_WEBHOOK_TRIGGER**: Comma-separated list of events that should trigger a webhook notification
  - Currently supported: `order.payment`

## Creating a Discord Webhook

To create a Discord webhook:

1. Open Discord and navigate to the server where you want to receive notifications
2. Go to Server Settings > Integrations > Webhooks
3. Click "New Webhook"
4. Give it a name (e.g., "Liquor Online Orders")
5. Select the channel where notifications should appear
6. Click "Copy Webhook URL" and paste it into your `.env` file

## Available Triggers

The application currently supports the following webhook triggers:

### order.payment

Sent when a new order is placed and payment is processed. Includes:
- Order ID
- Customer name
- Order total
- Number of items
- Payment method
- Order status

## Testing the Webhook

Administrators can test the webhook by making a POST request to:

```
POST /api/admin/test-discord-webhook
```

This requires administrator authentication and will send a test message to the configured webhook URL.

## Customizing Webhook Messages

The webhook messages are defined in `server/utils/discordWebhook.js`. You can customize the format, colors, and fields of the notifications by modifying this file.

## Implementing Additional Triggers

To add new trigger types:

1. Add the trigger name to your `DISCORD_WEBHOOK_TRIGGER` environment variable
2. Update the `sendDiscordWebhook` function in `server/utils/discordWebhook.js` to handle the new trigger type
3. Call the webhook function from the appropriate place in your codebase

Example:
```javascript
// Add to the relevant route/function where the event occurs
await sendDiscordWebhook({
  // Include relevant data for this trigger
  itemId: item.id,
  itemName: item.name,
  currentStock: item.stock
}, 'inventory.low');
``` 