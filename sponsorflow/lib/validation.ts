/**
 * Validation utilities for forms and data
 */

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate URL format
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate and format phone number (French format)
 */
export function formatPhoneNumber(phone: string): string {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');

  // Format as French phone number: +33 X XX XX XX XX or 0X XX XX XX XX
  if (cleaned.startsWith('33')) {
    const match = cleaned.match(/^(33)(\d)(\d{2})(\d{2})(\d{2})(\d{2})$/);
    if (match) {
      return `+${match[1]} ${match[2]} ${match[3]} ${match[4]} ${match[5]} ${match[6]}`;
    }
  } else if (cleaned.startsWith('0') && cleaned.length === 10) {
    const match = cleaned.match(/^(0)(\d)(\d{2})(\d{2})(\d{2})(\d{2})$/);
    if (match) {
      return `${match[1]}${match[2]} ${match[3]} ${match[4]} ${match[5]} ${match[6]}`;
    }
  }

  return phone;
}

/**
 * Validate phone number
 */
export function isValidPhoneNumber(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '');
  // French phone numbers: 10 digits starting with 0, or 11 digits starting with 33
  return /^(0[1-9]\d{8}|33[1-9]\d{8})$/.test(cleaned);
}

/**
 * Format currency amount
 */
export function formatCurrency(amount: number, currency: string = 'EUR', locale: string = 'fr-FR'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Parse currency string to number
 */
export function parseCurrency(value: string): number {
  // Remove all non-digit and non-decimal characters
  const cleaned = value.replace(/[^\d,.-]/g, '').replace(',', '.');
  return parseFloat(cleaned) || 0;
}

/**
 * Validate currency amount
 */
export function isValidAmount(amount: string | number): boolean {
  const num = typeof amount === 'string' ? parseCurrency(amount) : amount;
  return !isNaN(num) && num >= 0;
}

/**
 * Validate required field
 */
export function isRequired(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

/**
 * Validate string length
 */
export function isValidLength(value: string, min?: number, max?: number): boolean {
  const length = value.length;
  if (min !== undefined && length < min) return false;
  if (max !== undefined && length > max) return false;
  return true;
}

/**
 * Validate date
 */
export function isValidDate(date: string | Date): boolean {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d instanceof Date && !isNaN(d.getTime());
}

/**
 * Validate date is in the future
 */
export function isFutureDate(date: string | Date): boolean {
  if (!isValidDate(date)) return false;
  const d = typeof date === 'string' ? new Date(date) : date;
  return d > new Date();
}

/**
 * Validate percentage (0-100)
 */
export function isValidPercentage(value: number): boolean {
  return !isNaN(value) && value >= 0 && value <= 100;
}

/**
 * Sanitize HTML to prevent XSS
 */
export function sanitizeHtml(html: string): string {
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
}

/**
 * Validate file size
 */
export function isValidFileSize(file: File, maxSizeMB: number): boolean {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
}

/**
 * Validate file type
 */
export function isValidFileType(file: File, allowedTypes: string[]): boolean {
  return allowedTypes.some(type => {
    if (type.endsWith('/*')) {
      const category = type.split('/')[0];
      return file.type.startsWith(`${category}/`);
    }
    return file.type === type;
  });
}

/**
 * Create validation error message
 */
export function createErrorMessage(field: string, rule: string, params?: Record<string, unknown>): string {
  const messages: Record<string, string> = {
    required: `${field} is required`,
    email: `${field} must be a valid email address`,
    url: `${field} must be a valid URL`,
    phone: `${field} must be a valid phone number`,
    min: `${field} must be at least ${params?.min}`,
    max: `${field} must not exceed ${params?.max}`,
    minLength: `${field} must be at least ${params?.min} characters`,
    maxLength: `${field} must not exceed ${params?.max} characters`,
    pattern: `${field} format is invalid`,
    future: `${field} must be a future date`,
    percentage: `${field} must be between 0 and 100`,
  };

  return messages[rule] || `${field} is invalid`;
}
