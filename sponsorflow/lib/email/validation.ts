/**
 * Email validation utilities
 */

export interface EmailValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validate email address format
 */
export function validateEmail(email: string): EmailValidationResult {
  if (!email) {
    return {
      isValid: false,
      error: 'Email address is required',
    };
  }

  // Basic email regex pattern
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    return {
      isValid: false,
      error: 'Invalid email address format',
    };
  }

  // Check for common typos
  const commonDomainTypos = [
    { wrong: '@gmial.com', correct: '@gmail.com' },
    { wrong: '@gmai.com', correct: '@gmail.com' },
    { wrong: '@yahooo.com', correct: '@yahoo.com' },
    { wrong: '@outlok.com', correct: '@outlook.com' },
  ];

  const lowercaseEmail = email.toLowerCase();
  const typo = commonDomainTypos.find(t => lowercaseEmail.includes(t.wrong));

  if (typo) {
    return {
      isValid: false,
      error: `Did you mean ${email.replace(typo.wrong, typo.correct)}?`,
    };
  }

  return { isValid: true };
}

/**
 * Validate multiple email addresses
 */
export function validateEmails(emails: string[]): {
  valid: string[];
  invalid: Array<{ email: string; error: string }>;
} {
  const valid: string[] = [];
  const invalid: Array<{ email: string; error: string }> = [];

  emails.forEach(email => {
    const result = validateEmail(email.trim());
    if (result.isValid) {
      valid.push(email.trim());
    } else {
      invalid.push({ email: email.trim(), error: result.error || 'Invalid email' });
    }
  });

  return { valid, invalid };
}

/**
 * Sanitize email content to prevent injection
 */
export function sanitizeEmailContent(content: string): string {
  // Remove any script tags
  const withoutScripts = content.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // Remove any event handlers
  const withoutEvents = withoutScripts.replace(/on\w+\s*=\s*"[^"]*"/gi, '');

  return withoutEvents.trim();
}
