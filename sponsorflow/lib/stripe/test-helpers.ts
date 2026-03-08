/**
 * Stripe Testing Utilities
 *
 * Use these helpers during development to test payment flows
 * without actual charges.
 */

export const TEST_CARDS = {
  success: {
    number: '4242 4242 4242 4242',
    description: 'Successful payment',
  },
  decline: {
    number: '4000 0000 0000 0002',
    description: 'Card declined',
  },
  insufficientFunds: {
    number: '4000 0000 0000 9995',
    description: 'Insufficient funds',
  },
  lostCard: {
    number: '4000 0000 0000 9987',
    description: 'Lost card',
  },
  stolenCard: {
    number: '4000 0000 0000 9979',
    description: 'Stolen card',
  },
  expiredCard: {
    number: '4000 0000 0000 0069',
    description: 'Expired card',
  },
  incorrectCVC: {
    number: '4000 0000 0000 0127',
    description: 'Incorrect CVC',
  },
  processingError: {
    number: '4000 0000 0000 0119',
    description: 'Processing error',
  },
  requiresAuthentication: {
    number: '4000 0025 0000 3155',
    description: 'Requires 3D Secure authentication',
  },
  authenticationFails: {
    number: '4000 0000 0000 9995',
    description: '3D Secure authentication fails',
  },
  sepaSuccess: {
    iban: 'DE89370400440532013000',
    description: 'Successful SEPA payment',
  },
  sepaFailure: {
    iban: 'DE62370400440532013001',
    description: 'Failed SEPA payment',
  },
};

export const TEST_WEBHOOK_EVENTS = {
  checkoutCompleted: 'checkout.session.completed',
  subscriptionCreated: 'customer.subscription.created',
  subscriptionUpdated: 'customer.subscription.updated',
  subscriptionDeleted: 'customer.subscription.deleted',
  invoicePaymentSucceeded: 'invoice.payment_succeeded',
  invoicePaymentFailed: 'invoice.payment_failed',
};

/**
 * Mock subscription data for testing
 */
export const createMockSubscription = (
  status: 'trialing' | 'active' | 'past_due' | 'canceled' | 'expired' = 'active',
  daysFromNow: number = 30
) => {
  const now = new Date();
  const currentPeriodEnd = new Date(now.getTime() + daysFromNow * 24 * 60 * 60 * 1000);

  return {
    status,
    planType: status === 'trialing' ? 'trial' : 'monthly',
    currentPeriodEnd,
    cancelAtPeriodEnd: false,
    trialEnd: status === 'trialing' ? currentPeriodEnd : undefined,
    customerId: 'cus_test_123',
    subscriptionId: 'sub_test_123',
  };
};

/**
 * Test expiry dates for cards
 * Use any future date
 */
export const getTestExpiry = () => {
  const futureYear = new Date().getFullYear() + 2;
  return {
    month: '12',
    year: futureYear.toString(),
  };
};

/**
 * Test CVC
 * Any 3-digit code works in test mode
 */
export const TEST_CVC = '123';

/**
 * Test postal code
 * Any code works in test mode
 */
export const TEST_POSTAL_CODE = '12345';

/**
 * Common test scenarios
 */
export const TEST_SCENARIOS = {
  successfulMonthlySubscription: {
    card: TEST_CARDS.success.number,
    expiry: getTestExpiry(),
    cvc: TEST_CVC,
    postalCode: TEST_POSTAL_CODE,
    expectedOutcome: 'Subscription created successfully',
  },
  successfulAnnualSubscription: {
    card: TEST_CARDS.success.number,
    expiry: getTestExpiry(),
    cvc: TEST_CVC,
    postalCode: TEST_POSTAL_CODE,
    expectedOutcome: 'Subscription created successfully',
  },
  declinedCard: {
    card: TEST_CARDS.decline.number,
    expiry: getTestExpiry(),
    cvc: TEST_CVC,
    postalCode: TEST_POSTAL_CODE,
    expectedOutcome: 'Card declined',
  },
  requires3DSecure: {
    card: TEST_CARDS.requiresAuthentication.number,
    expiry: getTestExpiry(),
    cvc: TEST_CVC,
    postalCode: TEST_POSTAL_CODE,
    expectedOutcome: 'Authentication modal appears',
  },
  failedPaymentRetry: {
    description: 'Test failed payment and retry logic',
    steps: [
      '1. Create subscription with success card',
      '2. Update payment method to decline card via Stripe Dashboard',
      '3. Wait for next billing cycle or trigger invoice manually',
      '4. Verify webhook handles invoice.payment_failed',
      '5. Check subscription moves to past_due status',
      '6. Update to success card via customer portal',
      '7. Verify subscription returns to active status',
    ],
  },
  subscriptionCancellation: {
    description: 'Test subscription cancellation flow',
    steps: [
      '1. Create active subscription',
      '2. Cancel via customer portal',
      '3. Verify cancel_at_period_end is true',
      '4. Verify access continues until period end',
      '5. After period end, verify access is removed',
    ],
  },
};

/**
 * Webhook testing commands
 */
export const WEBHOOK_TEST_COMMANDS = {
  listenWebhooks: 'stripe listen --forward-to localhost:3000/api/webhooks/stripe',
  triggerCheckoutCompleted: 'stripe trigger checkout.session.completed',
  triggerSubscriptionUpdated: 'stripe trigger customer.subscription.updated',
  triggerPaymentSucceeded: 'stripe trigger invoice.payment_succeeded',
  triggerPaymentFailed: 'stripe trigger invoice.payment_failed',
};

/**
 * Print test card information to console
 */
export function printTestCards() {
  console.log('Stripe Test Cards:');
  console.log('==================');
  Object.entries(TEST_CARDS).forEach(([key, value]) => {
    console.log(`${key}: ${value.number} - ${value.description}`);
  });
  console.log('\nExpiry: Any future date (e.g., 12/34)');
  console.log('CVC: Any 3 digits (e.g., 123)');
  console.log('Postal: Any valid code (e.g., 12345)');
}

/**
 * Validate test environment
 */
export function isTestMode(): boolean {
  const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  return publishableKey?.startsWith('pk_test_') || false;
}

/**
 * Get test mode warning
 */
export function getTestModeWarning(): string | null {
  if (!isTestMode()) {
    return null;
  }

  return 'You are in Stripe test mode. Use test card numbers for checkout.';
}
