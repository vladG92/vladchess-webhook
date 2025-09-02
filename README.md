# Cal.com → GA4 Webhook Integration

This Netlify function handles Cal.com webhooks and sends booking events to Google Analytics 4.

## Setup Instructions

### 1. Deploy to Netlify

1. **Create new Netlify site:**
   - Go to [netlify.com](https://netlify.com)
   - Click "Add new site" → "Deploy manually"
   - Drag the entire `netlify` folder to deploy

2. **Get your webhook URL:**
   - After deployment: `https://your-site-name.netlify.app/.netlify/functions/cal-webhook`

### 2. Configure Environment Variables

In Netlify dashboard → Site settings → Environment variables:

- `GA4_API_SECRET` = Your GA4 Measurement Protocol API secret

**To get GA4 API Secret:**
1. Go to GA4 → Admin → Data Streams
2. Select your web stream (vladchess.com)
3. Scroll down → Measurement Protocol API secrets
4. Click "Create" → Copy the secret value

### 3. Configure Cal.com Webhooks

1. Go to [cal.com/settings/developer/webhooks](https://cal.com/settings/developer/webhooks)
2. Click "New Webhook"
3. **Webhook URL:** `https://your-site-name.netlify.app/.netlify/functions/cal-webhook`
4. **Events to subscribe:**
   - ☑️ Booking Created
   - ☑️ Booking Paid  
   - ☑️ Booking Cancelled
5. Click "Save"

### 4. Test the Integration

1. Make a test booking on cal.com/vlad-chess/consultation
2. Check Netlify function logs for webhook received
3. Verify events in GA4 → Configure → DebugView (real-time)
4. Check GA4 → Reports → Conversions (24-48 hour delay)

### 5. GA4 Event Mapping

| Cal.com Event | GA4 Event | Purpose |
|---------------|-----------|---------|
| BOOKING_CREATED | `booking_initiated` | Track booking interest |
| BOOKING_PAID | `purchase` | Track revenue conversion |
| BOOKING_CANCELLED | `booking_cancelled` | Track cancellations |

### 6. Set Up GA4 Conversions

In GA4 → Configure → Conversions:
- Add `booking_initiated` as conversion
- Add `purchase` as conversion (automatic for ecommerce)

## Local Testing

```bash
npm test
```

This runs the test script with mock Cal.com webhook payloads.

## Troubleshooting

- **Webhook not firing:** Check Cal.com webhook URL and events selected
- **GA4 events not appearing:** Verify GA4_API_SECRET environment variable
- **Function errors:** Check Netlify function logs in dashboard

## Files Structure

```
netlify/
├── functions/
│   └── cal-webhook.js     # Main webhook handler
├── netlify.toml          # Netlify configuration
├── package.json          # Dependencies
├── test-webhook.js       # Local testing script
└── README.md            # This file
```