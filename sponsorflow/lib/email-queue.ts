/**
 * Email queue system for managing bulk sends and rate limiting
 */

import { SendEmailOptions, SendEmailResult, sendEmail } from './email/send';

export type EmailQueueStatus = 'pending' | 'sending' | 'sent' | 'failed' | 'retrying';

export interface QueuedEmail {
  id: string;
  options: SendEmailOptions;
  status: EmailQueueStatus;
  attempts: number;
  maxAttempts: number;
  scheduledFor?: Date;
  sentAt?: Date;
  error?: string;
  result?: SendEmailResult;
}

export interface EmailQueueStats {
  total: number;
  pending: number;
  sending: number;
  sent: number;
  failed: number;
  retrying: number;
}

class EmailQueue {
  private queue: Map<string, QueuedEmail> = new Map();
  private processing = false;
  private processingInterval?: NodeJS.Timeout;

  /**
   * Add email to queue
   */
  add(options: SendEmailOptions, scheduledFor?: Date, maxAttempts: number = 3): string {
    const id = `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const queuedEmail: QueuedEmail = {
      id,
      options,
      status: 'pending',
      attempts: 0,
      maxAttempts,
      scheduledFor,
    };

    this.queue.set(id, queuedEmail);

    // Start processing if not already running
    if (!this.processing) {
      this.startProcessing();
    }

    return id;
  }

  /**
   * Add multiple emails to queue
   */
  addBulk(emails: SendEmailOptions[], scheduledFor?: Date): string[] {
    return emails.map(email => this.add(email, scheduledFor));
  }

  /**
   * Get email from queue
   */
  get(id: string): QueuedEmail | undefined {
    return this.queue.get(id);
  }

  /**
   * Remove email from queue
   */
  remove(id: string): boolean {
    return this.queue.delete(id);
  }

  /**
   * Get queue statistics
   */
  getStats(): EmailQueueStats {
    const stats: EmailQueueStats = {
      total: this.queue.size,
      pending: 0,
      sending: 0,
      sent: 0,
      failed: 0,
      retrying: 0,
    };

    this.queue.forEach(email => {
      stats[email.status]++;
    });

    return stats;
  }

  /**
   * Get all emails in queue
   */
  getAll(): QueuedEmail[] {
    return Array.from(this.queue.values());
  }

  /**
   * Clear completed or failed emails
   */
  cleanup(): void {
    const toRemove: string[] = [];

    this.queue.forEach((email, id) => {
      if (email.status === 'sent' || (email.status === 'failed' && email.attempts >= email.maxAttempts)) {
        toRemove.push(id);
      }
    });

    toRemove.forEach(id => this.queue.delete(id));
  }

  /**
   * Start processing queue
   */
  private startProcessing(): void {
    this.processing = true;

    this.processingInterval = setInterval(async () => {
      await this.processNext();
    }, 2000); // Process every 2 seconds
  }

  /**
   * Stop processing queue
   */
  stopProcessing(): void {
    this.processing = false;

    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = undefined;
    }
  }

  /**
   * Process next email in queue
   */
  private async processNext(): Promise<void> {
    // Find next pending email
    const nextEmail = this.findNextEmail();

    if (!nextEmail) {
      // No emails to process, stop processing
      if (this.queue.size === 0 || this.getStats().pending === 0) {
        this.stopProcessing();
      }
      return;
    }

    // Update status to sending
    nextEmail.status = 'sending';
    nextEmail.attempts++;

    try {
      // Send email
      const result = await sendEmail(nextEmail.options);

      // Update email status
      nextEmail.result = result;

      if (result.success) {
        nextEmail.status = 'sent';
        nextEmail.sentAt = new Date();
      } else {
        // Retry if not exceeded max attempts
        if (nextEmail.attempts < nextEmail.maxAttempts) {
          nextEmail.status = 'retrying';
          nextEmail.error = result.error;
        } else {
          nextEmail.status = 'failed';
          nextEmail.error = result.error;
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      if (nextEmail.attempts < nextEmail.maxAttempts) {
        nextEmail.status = 'retrying';
        nextEmail.error = errorMessage;
      } else {
        nextEmail.status = 'failed';
        nextEmail.error = errorMessage;
      }
    }
  }

  /**
   * Find next email to process
   */
  private findNextEmail(): QueuedEmail | undefined {
    const now = new Date();

    for (const email of this.queue.values()) {
      // Skip if already sent or being sent
      if (email.status === 'sending' || email.status === 'sent') {
        continue;
      }

      // Skip if failed and max attempts reached
      if (email.status === 'failed' && email.attempts >= email.maxAttempts) {
        continue;
      }

      // Skip if scheduled for future
      if (email.scheduledFor && email.scheduledFor > now) {
        continue;
      }

      return email;
    }

    return undefined;
  }

  /**
   * Retry failed email
   */
  retry(id: string): boolean {
    const email = this.queue.get(id);

    if (!email || email.status !== 'failed') {
      return false;
    }

    email.status = 'pending';
    email.attempts = 0;
    email.error = undefined;

    // Restart processing if needed
    if (!this.processing) {
      this.startProcessing();
    }

    return true;
  }

  /**
   * Retry all failed emails
   */
  retryAll(): number {
    let retried = 0;

    this.queue.forEach(email => {
      if (email.status === 'failed') {
        email.status = 'pending';
        email.attempts = 0;
        email.error = undefined;
        retried++;
      }
    });

    if (retried > 0 && !this.processing) {
      this.startProcessing();
    }

    return retried;
  }
}

// Export singleton instance
export const emailQueue = new EmailQueue();
