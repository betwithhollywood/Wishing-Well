import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing STRIPE_SECRET_KEY environment variable.');
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-06-20',
});

// The fixed price of "one coin" in cents. $5.00 = 500.
// Change this number any time -- no other code needs to change.
export const COIN_PRICE_CENTS = 500;
