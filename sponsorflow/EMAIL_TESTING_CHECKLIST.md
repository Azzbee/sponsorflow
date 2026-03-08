# Email Integration Testing Checklist

Use this checklist to verify the email integration is working correctly.

## Pre-Testing Setup

### Environment Configuration
- [ ] `.env.local` file exists in project root
- [ ] `RESEND_API_KEY` is set (starts with `re_`)
- [ ] `FROM_EMAIL` is configured
- [ ] `REPLY_TO_EMAIL` is set (optional)
- [ ] Development server restarted after env changes

### Resend Account
- [ ] Resend account created at [resend.com](https://resend.com)
- [ ] API key generated
- [ ] Domain verified (for production) or using test domain
- [ ] No quota/limit warnings in dashboard

## Unit Tests

### Email Validation
```bash
# Test in browser console or Node REPL
```

```javascript
// Test 1: Valid email
import { validateEmail } from '@/lib/email';
const result = validateEmail('test@example.com');
console.assert(result.isValid === true, 'Valid email should pass');

// Test 2: Invalid email
const result2 = validateEmail('invalid-email');
console.assert(result2.isValid === false, 'Invalid email should fail');

// Test 3: Common typo detection
const result3 = validateEmail('test@gmial.com');
console.assert(result3.error.includes('gmail'), 'Should detect typo');
```

- [ ] Valid emails pass validation
- [ ] Invalid emails fail validation
- [ ] Common typos are detected
- [ ] Empty email returns error

### Merge Fields
```javascript
import { replaceMergeFields } from '@/lib/merge-fields';

// Test merge field replacement
const template = 'Hello {{contact_first_name}} from {{company_name}}';
const data = { contact_first_name: 'John', company_name: 'Acme Corp' };
const result = replaceMergeFields(template, data);

console.assert(
  result === 'Hello John from Acme Corp',
  'Merge fields should be replaced'
);
```

- [ ] Merge fields are replaced correctly
- [ ] Missing fields remain as placeholders
- [ ] Multiple fields in one template work
- [ ] Special characters handled correctly

## API Endpoint Tests

### Test Email Endpoint

**Test 1: Basic Test Email**
```bash
curl -X POST http://localhost:3000/api/email/test \
  -H "Content-Type: application/json" \
  -d '{"to": "your-email@example.com"}'
```

Expected:
- [ ] HTTP 200 response
- [ ] `success: true` in response
- [ ] `messageId` returned
- [ ] Email received in inbox (check spam)

**Test 2: Missing Recipient**
```bash
curl -X POST http://localhost:3000/api/email/test \
  -H "Content-Type: application/json" \
  -d '{}'
```

Expected:
- [ ] HTTP 400 response
- [ ] Error message about missing recipient

**Test 3: Invalid Email**
```bash
curl -X POST http://localhost:3000/api/email/test \
  -H "Content-Type: application/json" \
  -d '{"to": "invalid-email"}'
```

Expected:
- [ ] HTTP 400 response
- [ ] Validation error message

### Send Email Endpoint

**Test 1: Simple Email**
```bash
curl -X POST http://localhost:3000/api/email/send \
  -H "Content-Type: application/json" \
  -d '{
    "to": "your-email@example.com",
    "subject": "Test Subject",
    "body": "Test body content"
  }'
```

Expected:
- [ ] HTTP 200 response
- [ ] Email sent successfully
- [ ] Message ID returned
- [ ] Email received

**Test 2: Email with Merge Fields**
```bash
curl -X POST http://localhost:3000/api/email/send \
  -H "Content-Type: application/json" \
  -d '{
    "to": "your-email@example.com",
    "subject": "Hello {{contact_first_name}}",
    "body": "Message from {{organization_name}}",
    "mergeData": {
      "contact_first_name": "John",
      "organization_name": "SponsorFlow"
    }
  }'
```

Expected:
- [ ] Email received with merged content
- [ ] Subject shows "Hello John"
- [ ] Body shows "Message from SponsorFlow"

**Test 3: Email with Deal ID**
```bash
curl -X POST http://localhost:3000/api/email/send \
  -H "Content-Type: application/json" \
  -d '{
    "to": "your-email@example.com",
    "subject": "Test",
    "body": "Test",
    "dealId": "deal_123"
  }'
```

Expected:
- [ ] Email sent successfully
- [ ] Activity logged (check logs)
- [ ] Deal ID tag applied

### Preview Email Endpoint

**Test 1: Basic Preview**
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

Expected:
- [ ] HTTP 200 response
- [ ] Preview shows merged content
- [ ] All fields detected
- [ ] No email sent

**Test 2: Missing Merge Data**
```bash
curl -X POST http://localhost:3000/api/email/preview \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Hello {{contact_first_name}}",
    "body": "Message from {{organization_name}}"
  }'
```

Expected:
- [ ] Preview shows original placeholders
- [ ] Missing fields listed

## UI Tests

### Send Email Dialog

**Test 1: Open Dialog from Deal Card**
1. Navigate to `/dashboard/pipeline`
2. Click on any deal card
3. Look for "Send Email" button
4. Click the button

Expected:
- [ ] Dialog opens
- [ ] Deal information displayed
- [ ] Templates list shown
- [ ] Category tabs visible

**Test 2: Select Template**
1. Open send email dialog
2. Click on a template

Expected:
- [ ] Move to preview step
- [ ] Template content shown
- [ ] Subject displayed
- [ ] Body displayed with merged data
- [ ] Recipient email input visible

**Test 3: Send Email**
1. Select a template
2. Enter recipient email
3. Click "Send Email" button

Expected:
- [ ] Button shows "Sending..." with spinner
- [ ] Button disabled during send
- [ ] Success toast notification appears
- [ ] Dialog closes automatically
- [ ] Template usage count incremented

**Test 4: Error Handling**
1. Disconnect internet or use invalid API key
2. Try to send email

Expected:
- [ ] Error toast notification shown
- [ ] Error message is user-friendly
- [ ] Dialog stays open
- [ ] Button returns to normal state

**Test 5: Validation**
1. Select template
2. Try to send without entering email

Expected:
- [ ] Send button disabled
- [ ] Cannot send email

**Test 6: Missing Merge Fields Warning**
1. Select template with fields like `{{sender_name}}`
2. Check if warning appears

Expected:
- [ ] Warning banner shown if fields missing
- [ ] Missing fields listed
- [ ] Can still send (fields show as placeholders)

### Template Preview

**Test 1: Real-time Preview**
1. Open send email dialog
2. Select different templates

Expected:
- [ ] Preview updates immediately
- [ ] Merge fields replaced with deal data
- [ ] Formatting preserved

## Email Queue Tests

### Basic Queue Operations

```javascript
import { emailQueue } from '@/lib/email-queue';

// Test 1: Add single email
const id = emailQueue.add({
  to: 'test@example.com',
  subject: 'Queue Test',
  html: '<p>Test</p>',
});

console.assert(id !== undefined, 'Should return email ID');

// Test 2: Check status
const email = emailQueue.get(id);
console.assert(email.status === 'pending', 'Should be pending');

// Test 3: Get statistics
const stats = emailQueue.getStats();
console.assert(stats.total > 0, 'Should have emails in queue');
```

- [ ] Can add emails to queue
- [ ] Status tracking works
- [ ] Statistics are accurate
- [ ] Queue processes automatically

### Bulk Operations

```javascript
// Add multiple emails
const ids = emailQueue.addBulk([
  { to: 'user1@example.com', subject: 'Test 1', html: '<p>1</p>' },
  { to: 'user2@example.com', subject: 'Test 2', html: '<p>2</p>' },
  { to: 'user3@example.com', subject: 'Test 3', html: '<p>3</p>' },
]);

// Wait for processing
setTimeout(() => {
  const stats = emailQueue.getStats();
  console.log(`Sent: ${stats.sent}/${stats.total}`);
}, 10000);
```

- [ ] Bulk add works
- [ ] Emails process in order
- [ ] Rate limiting applied
- [ ] All emails eventually sent

## Error Scenarios

### Invalid API Key
1. Set `RESEND_API_KEY=invalid_key` in `.env.local`
2. Restart server
3. Try to send email

Expected:
- [ ] Error message shown
- [ ] User-friendly error text
- [ ] No crash

### Network Failure
1. Disconnect internet
2. Try to send email

Expected:
- [ ] Retry attempts made
- [ ] Error after max retries
- [ ] Error message shown to user

### Rate Limit
1. Send 15+ emails rapidly

Expected:
- [ ] Queue manages rate limiting
- [ ] No 429 errors from Resend
- [ ] All emails eventually sent

### Invalid Email Format
1. Try to send to `invalid-email-format`

Expected:
- [ ] Validation catches it
- [ ] Error shown before API call
- [ ] Helpful error message

## Integration Tests

### End-to-End Flow
1. Go to pipeline page
2. Click deal card
3. Click "Send Email"
4. Select template
5. Enter your email
6. Click "Send Email"
7. Check inbox

Expected:
- [ ] Email received
- [ ] Subject correct
- [ ] Body has merged data
- [ ] From address correct
- [ ] Reply-to set (if configured)

### Activity Logging
1. Send email from deal card
2. Check deal activities (if implemented)

Expected:
- [ ] Activity created
- [ ] Type is 'email_sent'
- [ ] Subject stored
- [ ] Body stored
- [ ] Recipient stored in metadata
- [ ] Message ID stored

## Performance Tests

### Single Email Speed
```javascript
const start = Date.now();
await sendEmail({
  to: 'test@example.com',
  subject: 'Speed Test',
  html: '<p>Test</p>',
});
const time = Date.now() - start;
console.log(`Time: ${time}ms`);
```

Expected:
- [ ] Completes in < 1000ms
- [ ] No timeouts
- [ ] Consistent timing

### Bulk Email Performance
```javascript
import { sendBulkEmails } from '@/lib/email';

const emails = Array(10).fill(null).map((_, i) => ({
  to: `test${i}@example.com`,
  subject: `Bulk Test ${i}`,
  html: `<p>Test ${i}</p>`,
}));

const start = Date.now();
const results = await sendBulkEmails(emails);
const time = Date.now() - start;

console.log(`10 emails in ${time}ms`);
console.log(`Success: ${results.successful}/${emails.length}`);
```

Expected:
- [ ] All emails sent
- [ ] Rate limiting respected
- [ ] No failures

## Security Tests

### XSS Prevention
```javascript
const result = await sendEmail({
  to: 'test@example.com',
  subject: 'Test',
  html: '<script>alert("xss")</script><p>Content</p>',
});
```

Expected:
- [ ] Script tags removed
- [ ] Safe content sent
- [ ] No XSS in received email

### Email Injection
```javascript
const result = await sendEmail({
  to: 'test@example.com\nBcc: hacker@evil.com',
  subject: 'Test',
  html: '<p>Test</p>',
});
```

Expected:
- [ ] Validation catches injection
- [ ] Email rejected
- [ ] Error returned

## Production Readiness

### Configuration Check
```javascript
import { validateEmailConfig } from '@/lib/email';

const { valid, errors, warnings } = validateEmailConfig();
console.log('Valid:', valid);
console.log('Errors:', errors);
console.log('Warnings:', warnings);
```

- [ ] No configuration errors
- [ ] All warnings addressed
- [ ] Production domain configured
- [ ] API key is production key (not test)

### Domain Verification
1. Go to [Resend Domains](https://resend.com/domains)
2. Check domain status

Expected:
- [ ] Domain verified (green checkmark)
- [ ] DNS records configured
- [ ] Test email from domain works

### Monitoring
- [ ] Error logging configured
- [ ] Email metrics tracked
- [ ] Rate limit monitoring
- [ ] Bounce handling ready

## Documentation Check

- [ ] README files are clear
- [ ] Code examples work
- [ ] API documentation accurate
- [ ] Environment variables documented
- [ ] Troubleshooting guide helpful

## Final Verification

### Checklist Complete
- [ ] All unit tests pass
- [ ] All API tests pass
- [ ] All UI tests pass
- [ ] Error handling works
- [ ] Performance acceptable
- [ ] Security measures in place
- [ ] Documentation complete

### Sign-off
- [ ] Developer tested
- [ ] QA tested (if applicable)
- [ ] Stakeholder approved
- [ ] Ready for production

## Troubleshooting

If any tests fail:

1. **Check logs** - Browser console and server console
2. **Verify env** - Double-check `.env.local`
3. **Restart server** - After env changes
4. **Check Resend dashboard** - Look for errors/logs
5. **Review docs** - EMAIL_INTEGRATION_README.md
6. **Test API directly** - Use curl/Postman
7. **Simplify test** - Start with basic test email

## Success!

Once all tests pass, the email integration is ready to use! 🎉

Remember to:
- Configure production domain
- Set up monitoring
- Enable webhook handlers (future)
- Train users on the feature
