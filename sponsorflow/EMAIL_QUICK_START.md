# Email Integration Quick Start Guide

Get email sending working in SponsorFlow in 5 minutes!

## Step 1: Get Resend API Key (2 minutes)

1. Go to [resend.com](https://resend.com) and sign up (free tier available)
2. Navigate to [API Keys](https://resend.com/api-keys)
3. Click "Create API Key"
4. Copy your API key (starts with `re_`)

## Step 2: Configure Environment (1 minute)

Create or update `.env.local` in the project root:

```env
# Resend Configuration
RESEND_API_KEY=re_paste_your_api_key_here

# For testing, use Resend's test domain
FROM_EMAIL=onboarding@resend.dev

# Optional: Your reply-to email
REPLY_TO_EMAIL=your-email@example.com
```

## Step 3: Start Development Server (1 minute)

```bash
npm run dev
```

## Step 4: Test Email Sending (1 minute)

### Option A: Use the Test API Endpoint

```bash
curl -X POST http://localhost:3000/api/email/test \
  -H "Content-Type: application/json" \
  -d '{
    "to": "your-email@example.com"
  }'
```

Check your inbox for the test email!

### Option B: Use the UI

1. Go to `http://localhost:3000/dashboard/pipeline`
2. Click on any deal card
3. Click "Send Email" button
4. Select a template
5. Enter your email address
6. Click "Send Email"

## Verification

If successful, you should see:
- ✓ Success toast notification
- ✓ Email in your inbox (check spam if needed)
- ✓ Activity logged for the deal
- ✓ Template usage count incremented

## Troubleshooting

### "RESEND_API_KEY is not set" Error

Make sure:
1. `.env.local` file exists in project root
2. File contains `RESEND_API_KEY=re_...`
3. Restart dev server after adding environment variables

### Email Not Arriving

1. Check spam/junk folder
2. Verify API key is correct
3. Check console for errors
4. Test with the test endpoint first

### "Domain not verified" Error

You're using Resend's test domain (`onboarding@resend.dev`) which works for testing but has limitations:
- Can only send to your own verified email
- Limited to 100 emails per day

**For Production:**
1. Add your domain in [Resend Domains](https://resend.com/domains)
2. Add DNS records
3. Update `FROM_EMAIL` to use your domain

## Next Steps

### Configure Your Domain (Production)

1. **Add Domain to Resend:**
   - Go to [Resend Domains](https://resend.com/domains)
   - Click "Add Domain"
   - Enter your domain (e.g., `yourdomain.com`)

2. **Add DNS Records:**
   Resend will provide DNS records to add:
   ```
   TXT  @  v=DMARC1; p=none
   TXT  resend._domainkey  [provided value]
   ```

3. **Update Environment:**
   ```env
   FROM_EMAIL=SponsorFlow <noreply@yourdomain.com>
   ```

4. **Verify:**
   - Wait for DNS propagation (usually 5-15 minutes)
   - Resend will automatically verify
   - Send a test email

### Customize Email Templates

1. Go to `/dashboard/templates`
2. Click "New Template"
3. Use merge fields like:
   - `{{company_name}}`
   - `{{contact_first_name}}`
   - `{{event_name}}`
   - `{{amount}}`

### Enable Email Tracking (Optional)

Add webhooks in Resend to track:
- Email opens
- Link clicks
- Bounces
- Complaints

```typescript
// In app/api/webhooks/resend/route.ts
export async function POST(request: Request) {
  const event = await request.json();

  switch (event.type) {
    case 'email.opened':
      await trackEmailOpen(event.data.message_id);
      break;
    case 'email.clicked':
      await trackEmailClick(event.data.message_id, event.data.url);
      break;
    case 'email.bounced':
      await handleEmailBounce(event.data.email, 'hard');
      break;
  }

  return new Response('OK', { status: 200 });
}
```

## Usage Examples

### Send Email Programmatically

```typescript
import { sendEmail } from '@/lib/email';

const result = await sendEmail({
  to: 'recipient@example.com',
  subject: 'Partnership Opportunity',
  html: '<h1>Hello!</h1><p>We would like to partner with you.</p>',
  replyTo: 'partnerships@yourdomain.com',
  tags: [
    { name: 'campaign', value: 'outreach-2024' },
    { name: 'type', value: 'partnership' },
  ],
});

if (result.success) {
  console.log('Email sent!', result.messageId);
} else {
  console.error('Failed:', result.error);
}
```

### Use Email Queue for Bulk Sending

```typescript
import { emailQueue } from '@/lib/email-queue';

// Add emails to queue
const emailIds = emailQueue.addBulk([
  {
    to: 'user1@example.com',
    subject: 'Update',
    html: '<p>Content 1</p>',
  },
  {
    to: 'user2@example.com',
    subject: 'Update',
    html: '<p>Content 2</p>',
  },
]);

// Check progress
const stats = emailQueue.getStats();
console.log(`Sent: ${stats.sent}/${stats.total}`);
```

### Preview Email Before Sending

```typescript
const response = await fetch('/api/email/preview', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    subject: 'Hello {{contact_first_name}}',
    body: 'Message from {{organization_name}}',
    mergeData: {
      contact_first_name: 'John',
      organization_name: 'SponsorFlow',
    },
  }),
});

const { preview } = await response.json();
console.log(preview.subject); // "Hello John"
console.log(preview.body);    // "Message from SponsorFlow"
```

## API Reference Summary

### Send Email
```
POST /api/email/send
Body: { to, subject, body, mergeData?, dealId?, templateId? }
```

### Preview Email
```
POST /api/email/preview
Body: { subject, body, mergeData? }
```

### Test Email
```
POST /api/email/test
Body: { to, subject?, body? }
```

## Rate Limits (Default)

- **10 emails/minute** - Prevents rate limit errors
- **100 emails/hour** - Safe for most use cases
- **3 retry attempts** - Handles transient failures

Adjust in `lib/resend.ts` if needed.

## Common Merge Fields

```typescript
{
  company_name: 'Acme Corp',
  contact_name: 'John Doe',
  contact_first_name: 'John',
  organization_name: 'Your Org',
  sender_name: 'Jane Smith',
  sender_role: 'Manager',
  amount: '€10,000',
  event_name: 'Summit 2024',
  deadline: '2024-12-31',
}
```

## Need Help?

1. Check [EMAIL_INTEGRATION_README.md](/EMAIL_INTEGRATION_README.md) for detailed docs
2. Review [Resend Docs](https://resend.com/docs)
3. Check console logs for errors
4. Verify environment variables are set

## Success Checklist

- [ ] Resend account created
- [ ] API key added to `.env.local`
- [ ] Dev server restarted
- [ ] Test email sent successfully
- [ ] Email received in inbox
- [ ] Send email dialog works from UI
- [ ] Templates preview correctly
- [ ] Merge fields replace properly

You're all set! Start sending emails from SponsorFlow! 🚀
