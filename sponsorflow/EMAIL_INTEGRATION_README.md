# Email Integration with Resend

This document describes the email integration for SponsorFlow using Resend.

## Overview

The email integration allows users to send templated emails directly from deal cards and the templates page. It includes features like:

- Email template system with merge fields
- Real-time email preview with merged data
- Rate limiting and retry logic
- Email queue for bulk sending
- Activity tracking for sent emails
- Email validation and sanitization
- Test email functionality

## Setup

### 1. Install Dependencies

The Resend package is already installed. If needed, run:

```bash
npm install resend
```

### 2. Configure Environment Variables

Add the following to your `.env.local` file:

```env
# Resend API Key (get from https://resend.com/api-keys)
RESEND_API_KEY=re_your_api_key_here

# Email sender (must be verified domain in Resend)
FROM_EMAIL=SponsorFlow <noreply@yourdomain.com>

# Optional: Reply-to address
REPLY_TO_EMAIL=support@yourdomain.com
```

### 3. Verify Domain in Resend

1. Go to [Resend Dashboard](https://resend.com/domains)
2. Add and verify your domain
3. Update `FROM_EMAIL` with your verified domain

For testing, you can use the default Resend test domain: `onboarding@resend.dev`

## Architecture

### Directory Structure

```
lib/
  email/
    validation.ts    # Email validation utilities
    send.ts          # Email sending with retry logic
    activity.ts      # Activity tracking
    index.ts         # Centralized exports
  resend.ts          # Resend client configuration
  email-queue.ts     # Email queue system

app/api/email/
  send/route.ts      # POST /api/email/send
  preview/route.ts   # POST /api/email/preview
  test/route.ts      # POST /api/email/test
```

### Components

**Modified:**
- `components/templates/send-email-dialog.tsx` - Now integrates with real API

## API Endpoints

### POST /api/email/send

Send an email with template and merge fields.

**Request:**
```json
{
  "to": "recipient@example.com",
  "subject": "Opportunité de partenariat - {{event_name}}",
  "body": "Email body with {{merge_fields}}",
  "dealId": "deal_123",
  "templateId": "template_456",
  "mergeData": {
    "event_name": "Tech Summit 2024",
    "company_name": "Acme Corp",
    "contact_first_name": "John"
  },
  "from": "sender@yourdomain.com",
  "replyTo": "reply@yourdomain.com",
  "cc": ["cc@example.com"],
  "bcc": ["bcc@example.com"]
}
```

**Response:**
```json
{
  "success": true,
  "messageId": "msg_abc123",
  "message": "Email sent successfully"
}
```

### POST /api/email/preview

Preview email with merged fields without sending.

**Request:**
```json
{
  "subject": "Hello {{contact_first_name}}",
  "body": "Email from {{organization_name}}",
  "mergeData": {
    "contact_first_name": "John",
    "organization_name": "SponsorFlow"
  }
}
```

**Response:**
```json
{
  "success": true,
  "preview": {
    "subject": "Hello John",
    "body": "Email from SponsorFlow"
  },
  "fields": {
    "all": ["contact_first_name", "organization_name"],
    "invalid": [],
    "missing": []
  }
}
```

### POST /api/email/test

Send a test email to verify configuration.

**Request:**
```json
{
  "to": "test@example.com",
  "subject": "Test Email",
  "body": "<h1>Test</h1>",
  "mergeData": {}
}
```

**Response:**
```json
{
  "success": true,
  "messageId": "msg_test123",
  "message": "Test email sent successfully to test@example.com"
}
```

## Usage

### Send Email from Deal Card

1. Open a deal card
2. Click "Send Email" button
3. Select a template
4. Review preview with merged data
5. Enter recipient email
6. Click "Send Email"

The email will be sent via Resend and logged as an activity.

### Email Queue

For bulk sending or scheduled emails:

```typescript
import { emailQueue } from '@/lib/email-queue';

// Add single email to queue
const emailId = emailQueue.add({
  to: 'recipient@example.com',
  subject: 'Subject',
  html: '<p>Body</p>',
});

// Add bulk emails
const ids = emailQueue.addBulk([
  { to: 'user1@example.com', subject: 'Subject 1', html: '<p>Body 1</p>' },
  { to: 'user2@example.com', subject: 'Subject 2', html: '<p>Body 2</p>' },
]);

// Check status
const email = emailQueue.get(emailId);
console.log(email.status); // 'pending' | 'sending' | 'sent' | 'failed'

// Get statistics
const stats = emailQueue.getStats();
console.log(stats); // { total, pending, sending, sent, failed, retrying }

// Retry failed email
emailQueue.retry(emailId);

// Cleanup completed emails
emailQueue.cleanup();
```

### Email Validation

```typescript
import { validateEmail, validateEmails } from '@/lib/email';

// Validate single email
const result = validateEmail('user@example.com');
if (!result.isValid) {
  console.error(result.error);
}

// Validate multiple emails
const { valid, invalid } = validateEmails([
  'good@example.com',
  'bad-email',
  'typo@gmial.com', // Will suggest @gmail.com
]);
```

### Activity Tracking

```typescript
import { trackEmailSent } from '@/lib/email';

await trackEmailSent(
  'deal_123',           // Deal ID
  'recipient@test.com', // Recipient
  'Email Subject',      // Subject
  'Email Body',         // Body
  'msg_abc123'          // Message ID from Resend
);
```

## Merge Fields

Available merge fields for templates:

- `{{company_name}}` - Company name from deal
- `{{contact_name}}` - Full contact name
- `{{contact_first_name}}` - Contact first name
- `{{organization_name}}` - Your organization name
- `{{sender_name}}` - Your name
- `{{sender_role}}` - Your role/title
- `{{amount}}` - Deal amount (formatted)
- `{{event_name}}` - Event name
- `{{deadline}}` - Deadline date

## Rate Limiting

Default rate limits (configured in `lib/resend.ts`):

- **10 emails per minute**
- **100 emails per hour**
- **3 retry attempts** on failure
- **2 seconds** delay between retries (exponential backoff)

Adjust these in `RATE_LIMITS` configuration if needed.

## Error Handling

The system handles various error scenarios:

1. **Invalid Email Address** - Validation error returned immediately
2. **Rate Limit Exceeded** - Automatic retry with exponential backoff
3. **Network Failure** - Retry up to 3 times
4. **Invalid API Key** - Error logged and returned to user
5. **Domain Not Verified** - Resend returns verification error

All errors are logged and shown to users via toast notifications.

## Testing

### Test Email Sending

Send a test email to verify configuration:

```bash
curl -X POST http://localhost:3000/api/email/test \
  -H "Content-Type: application/json" \
  -d '{
    "to": "your-email@example.com",
    "subject": "Test Email",
    "body": "<h1>Testing Resend Integration</h1>"
  }'
```

### Test Email Preview

Preview email without sending:

```bash
curl -X POST http://localhost:3000/api/email/preview \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Hello {{contact_first_name}}",
    "body": "Message from {{organization_name}}",
    "mergeData": {
      "contact_first_name": "John",
      "organization_name": "SponsorFlow"
    }
  }'
```

## Security

- **API Key Protection** - Never expose in client-side code
- **Email Validation** - All emails validated before sending
- **Content Sanitization** - HTML content sanitized to prevent XSS
- **Rate Limiting** - Prevents abuse and API quota exhaustion
- **Environment Variables** - Sensitive data stored in `.env.local`

## Troubleshooting

### Email Not Sending

1. Check `RESEND_API_KEY` is set correctly
2. Verify domain in Resend dashboard
3. Check browser console and server logs for errors
4. Ensure `FROM_EMAIL` uses verified domain

### "Domain not verified" Error

1. Go to [Resend Domains](https://resend.com/domains)
2. Add your domain
3. Add DNS records as instructed
4. Wait for verification (usually a few minutes)

### Rate Limit Errors

- Adjust `RATE_LIMITS` in `lib/resend.ts`
- Use email queue for bulk sending
- Consider upgrading Resend plan

## Production Considerations

1. **Domain Setup** - Use your own verified domain
2. **Error Monitoring** - Set up logging/monitoring (e.g., Sentry)
3. **Email Tracking** - Implement open/click tracking webhooks
4. **Bounce Handling** - Set up bounce webhook handlers
5. **Queue Persistence** - Store queue in database for reliability
6. **Rate Limit Monitoring** - Track API usage and limits
7. **Backup Provider** - Consider fallback email service

## Future Enhancements

- [ ] Email open/click tracking
- [ ] Bounce handling and suppression lists
- [ ] Email scheduling
- [ ] A/B testing for templates
- [ ] Email attachments
- [ ] Rich text editor for templates
- [ ] Email analytics dashboard
- [ ] Webhook handlers for Resend events
- [ ] Queue persistence in database
- [ ] Template variables validation

## Resources

- [Resend Documentation](https://resend.com/docs)
- [Resend API Reference](https://resend.com/docs/api-reference)
- [Resend Node.js SDK](https://github.com/resendlabs/resend-node)
- [Email Best Practices](https://resend.com/docs/best-practices)

## Support

For issues or questions:
1. Check this documentation
2. Review Resend documentation
3. Check application logs
4. Contact development team
