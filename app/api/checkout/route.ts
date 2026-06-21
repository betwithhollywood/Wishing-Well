import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { stripe, COIN_PRICE_CENTS } from '@/lib/stripe';

const MAX_WISH_LENGTH = 280;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const wishText = (body?.wish ?? '').toString().trim();

    if (!wishText) {
      return NextResponse.json({ error: 'Wish text is required.' }, { status: 400 });
    }
    if (wishText.length > MAX_WISH_LENGTH) {
      return NextResponse.json(
        { error: `Wish must be ${MAX_WISH_LENGTH} characters or fewer.` },
        { status: 400 }
      );
    }

    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL;
    if (!origin) {
      return NextResponse.json({ error: 'Server misconfiguration: no site URL.' }, { status: 500 });
    }

    // Create the Stripe Checkout session first so we have its ID.
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'A coin for the wishing well',
              description: 'One wish, tossed into the well.',
            },
            unit_amount: COIN_PRICE_CENTS,
          },
          quantity: 1,
        },
      ],
      success_url: `${origin}/?wish_success=1&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?wish_canceled=1`,
      metadata: {
        wish_text: wishText.slice(0, 500), // metadata values capped by Stripe anyway
      },
    });

    // Store the wish as "pending" -- it will only flip to "public" once
    // the webhook confirms payment actually succeeded.
    await sql`
      INSERT INTO wishes (wish_text, stripe_session_id, amount_cents, status)
      VALUES (${wishText}, ${session.id}, ${COIN_PRICE_CENTS}, 'pending')
    `;

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('Checkout error:', err);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
