import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { stripe } from '@/lib/stripe';
import type Stripe from 'stripe';

// Stripe webhooks must receive the raw request body to verify the signature.
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const signature = req.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: 'Missing signature or secret.' }, { status: 400 });
  }

  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;

    if (session.payment_status === 'paid') {
      // Flip this specific wish from "pending" to "public" only now,
      // only because Stripe itself (not the browser) confirmed payment.
      await sql`
        UPDATE wishes
        SET status = 'public'
        WHERE stripe_session_id = ${session.id} AND status = 'pending'
      `;
    }
  }

  // Always 200 quickly so Stripe doesn't retry unnecessarily.
  return NextResponse.json({ received: true });
}
