// Cal.com webhook handler for GA4 tracking
const fetch = require('node-fetch');

exports.handler = async (event, context) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    // Parse Cal.com webhook payload
    const webhookData = JSON.parse(event.body);

    console.log('Cal.com webhook received:', webhookData.triggerEvent);

    // Extract booking information
    const {
      triggerEvent,
      payload: {
        eventType,
        booking,
        organizer,
        attendees,
        metadata
      }
    } = webhookData;

    // Check for client_id in query parameters (e.g., ?client_id=123.456)
    // or inside the Cal.com booking metadata
    const extractedClientId =
      event.queryStringParameters?.client_id ||
      event.queryStringParameters?.clientId ||
      metadata?.client_id ||
      booking?.metadata?.client_id;

    // Determine GA4 event parameters based on Cal.com event
    let gaEvent = {};

    switch (triggerEvent) {
      case 'BOOKING_CREATED':
        gaEvent = {
          name: 'booking_initiated',
          params: {
            event_category: 'booking',
            service_type: eventType.slug,
            service_title: eventType.title,
            booking_id: booking.id,
            attendee_count: attendees.length,
            session_duration: eventType.length,
            currency: 'USD',
            value: eventType.price || 0
          }
        };
        break;

      case 'BOOKING_PAID':
        gaEvent = {
          name: 'purchase',
          params: {
            event_category: 'ecommerce',
            transaction_id: booking.id,
            item_category: 'chess_coaching',
            item_name: eventType.title,
            item_id: eventType.slug,
            currency: 'USD',
            value: booking.paid || eventType.price || 0,
            quantity: 1
          }
        };
        break;

      case 'BOOKING_CANCELLED':
        gaEvent = {
          name: 'booking_cancelled',
          params: {
            event_category: 'booking',
            service_type: eventType.slug,
            booking_id: booking.id,
            cancellation_reason: booking.cancellationReason || 'user_cancelled'
          }
        };
        break;

      default:
        console.log('Unhandled Cal.com event:', triggerEvent);
        return {
          statusCode: 200,
          body: JSON.stringify({ message: 'Event received but not tracked' })
        };
    }

    // Send to GA4 Measurement Protocol
    const ga4Response = await sendToGA4(gaEvent, attendees[0]?.email, extractedClientId);

    console.log('GA4 response status:', ga4Response.status);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: 'Webhook processed successfully',
        eventTracked: gaEvent.name,
        ga4Status: ga4Response.status
      })
    };

  } catch (error) {
    console.error('Webhook processing error:', error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'Internal server error',
        details: error.message
      })
    };
  }
};

// Function to send events to GA4 Measurement Protocol
async function sendToGA4(eventData, userEmail = '', overrideClientId = null) {
  const GA4_MEASUREMENT_ID = 'G-DB1X35K6RR';
  const GA4_API_SECRET = process.env.GA4_API_SECRET;

  if (!GA4_API_SECRET) {
    console.error('GA4_API_SECRET environment variable not set');
    return { status: 'error', message: 'API secret not configured' };
  }

  // Generate client ID (use explicit ID if provided, otherwise email hash or random ID)
  const clientId = overrideClientId || (userEmail
    ? generateClientId(userEmail)
    : `${Date.now()}.${Math.random()}`);

  const payload = {
    client_id: clientId,
    user_id: userEmail ? hashEmail(userEmail) : undefined,
    events: [eventData]
  };

  try {
    const response = await fetch(
      `https://www.google-analytics.com/mp/collect?measurement_id=${GA4_MEASUREMENT_ID}&api_secret=${GA4_API_SECRET}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      }
    );

    return {
      status: response.status,
      success: response.ok
    };

  } catch (error) {
    console.error('GA4 API error:', error);
    return {
      status: 'error',
      message: error.message
    };
  }
}

// Generate consistent client ID from email
function generateClientId(email) {
  const hash = require('crypto').createHash('md5').update(email).digest('hex');
  return `${hash.substring(0, 10)}.${Date.now()}`;
}

// Hash email for user_id (privacy-friendly)
function hashEmail(email) {
  return require('crypto').createHash('sha256').update(email).digest('hex').substring(0, 16);
}