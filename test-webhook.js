// Test script for Cal.com webhook handler
const { handler } = require('./functions/cal-webhook.js');

// Mock Cal.com webhook payload for BOOKING_CREATED (with client_id in query string)
const mockBookingCreatedEvent = {
  httpMethod: 'POST',
  queryStringParameters: {
    client_id: '123456789.987654321'
  },
  body: JSON.stringify({
    triggerEvent: 'BOOKING_CREATED',
    payload: {
      eventType: {
        id: 1,
        title: '60 Minute Chess Coaching Session',
        slug: '1-hour',
        length: 60,
        price: 50
      },
      booking: {
        id: 12345,
        uid: 'booking-uid-123',
        startTime: '2025-09-03T15:00:00Z',
        endTime: '2025-09-03T16:00:00Z',
        status: 'ACCEPTED'
      },
      organizer: {
        name: 'Vlad Ghita',
        email: 'vlad@vladchess.com'
      },
      attendees: [{
        name: 'John Doe',
        email: 'john@example.com',
        timeZone: 'America/New_York'
      }]
    }
  })
};

// Mock Cal.com webhook payload for BOOKING_PAID
const mockBookingPaidEvent = {
  httpMethod: 'POST',
  body: JSON.stringify({
    triggerEvent: 'BOOKING_PAID',
    payload: {
      eventType: {
        id: 1,
        title: '60 Minute Chess Coaching Session',
        slug: '1-hour',
        length: 60,
        price: 50
      },
      booking: {
        id: 12345,
        uid: 'booking-uid-123',
        paid: 50,
        status: 'ACCEPTED'
      },
      organizer: {
        name: 'Vlad Ghita',
        email: 'vlad@vladchess.com'
      },
      attendees: [{
        name: 'John Doe',
        email: 'john@example.com'
      }],
      metadata: {
        client_id: '987654321.123456789'
      }
    }
  })
};

async function testWebhook() {
  console.log('Testing Cal.com webhook handler...\n');

  // Test BOOKING_CREATED event
  console.log('1. Testing BOOKING_CREATED event:');
  const bookingResult = await handler(mockBookingCreatedEvent, {});
  console.log('Response:', JSON.parse(bookingResult.body));
  console.log('Status:', bookingResult.statusCode, '\n');

  // Test BOOKING_PAID event
  console.log('2. Testing BOOKING_PAID event:');
  const paymentResult = await handler(mockBookingPaidEvent, {});
  console.log('Response:', JSON.parse(paymentResult.body));
  console.log('Status:', paymentResult.statusCode, '\n');

  // Test invalid method
  console.log('3. Testing GET request (should fail):');
  const invalidResult = await handler({ httpMethod: 'GET', body: '' }, {});
  console.log('Response:', JSON.parse(invalidResult.body));
  console.log('Status:', invalidResult.statusCode);
}

// Set environment variable for testing (replace with your actual GA4 API secret)
process.env.GA4_API_SECRET = 'your_ga4_api_secret_here';

testWebhook().catch(console.error);