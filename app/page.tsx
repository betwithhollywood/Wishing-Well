'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import WellIllustration from '@/components/WellIllustration';
import WishWall from '@/components/WishWall';

const MAX_LEN = 280;

function WellPage() {
  const [wish, setWish] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showCoin, setShowCoin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ kind: 'success' | 'canceled' | 'pending'; message: string } | null>(null);
  const [refreshSignal, setRefreshSignal] = useState(0);

  const router = useRouter();
  const searchParams = useSearchParams();

  // Handle returning from Stripe Checkout.
  useEffect(() => {
    const success = searchParams.get('wish_success');
    const canceled = searchParams.get('wish_canceled');
    const sessionId = searchParams.get('session_id');

    if (success && sessionId) {
      // Poll briefly for the webhook to land, since it's an async server-to-server call.
      let attempts = 0;
      const poll = async () => {
        attempts += 1;
        try {
          const res = await fetch(`/api/wishes?session_id=${encodeURIComponent(sessionId)}`);
          const data = await res.json();
          if (data.found && data.published) {
            setBanner({ kind: 'success', message: 'Your coin has settled at the bottom. Your wish is now part of the well.' });
            setRefreshSignal((n) => n + 1);
            return;
          }
        } catch {
          // ignore, will retry
        }
        if (attempts < 8) {
          setTimeout(poll, 1500);
        } else {
          setBanner({
            kind: 'pending',
            message: 'Payment received — your wish is settling into the well and will appear shortly.',
          });
        }
      };
      poll();
      router.replace('/', { scroll: false });
    } else if (canceled) {
      setBanner({ kind: 'canceled', message: 'No coin was thrown, and no charge was made. Your wish is still yours to make.' });
      router.replace('/', { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmed = wish.trim();
    if (!trimmed) {
      setError('Type a wish before you toss your coin.');
      return;
    }
    if (trimmed.length > MAX_LEN) {
      setError(`Keep it under ${MAX_LEN} characters.`);
      return;
    }

    setSubmitting(true);
    setShowCoin(true);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wish: trimmed }),
      });
      const data = await res.json();

      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Could not start checkout.');
      }

      // Let the coin-drop animation play briefly before leaving for Stripe.
      setTimeout(() => {
        window.location.href = data.url;
      }, 900);
    } catch (err) {
      setSubmitting(false);
      setShowCoin(false);
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    }
  }

  return (
    <main className="min-h-screen starfield bg-well-dark text-white flex flex-col">
      <div className="flex-1 flex flex-col items-center px-4 pt-14 pb-10">
        <h1 className="font-serif text-3xl sm:text-4xl text-well-coinlight tracking-wide text-center">
          The Wishing Well
        </h1>
        <p className="text-well-stonelight text-sm mt-2 text-center max-w-sm">
          Toss a coin for $5. Make a wish. Watch it join the others below.
        </p>

        <div className="mt-6 w-full">
          <WellIllustration showCoin={showCoin} />
        </div>

        {banner && (
          <div
            role="status"
            className={`mt-2 mb-2 max-w-md text-center text-sm rounded-lg px-4 py-3 border ${
              banner.kind === 'success'
                ? 'border-well-coin/40 bg-well-coin/10 text-well-coinlight'
                : banner.kind === 'pending'
                ? 'border-white/20 bg-white/5 text-well-stonelight'
                : 'border-white/10 bg-white/5 text-well-stonelight'
            }`}
          >
            {banner.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full max-w-md mt-4 flex flex-col gap-3">
          <label htmlFor="wish" className="sr-only">
            Your wish
          </label>
          <textarea
            id="wish"
            value={wish}
            onChange={(e) => setWish(e.target.value)}
            maxLength={MAX_LEN}
            disabled={submitting}
            placeholder="What do you wish for?"
            rows={3}
            className="w-full resize-none rounded-lg bg-white/[0.06] border border-white/15 focus:border-well-coin focus:outline-none focus:ring-2 focus:ring-well-coin/30 px-4 py-3 font-serif text-[15px] placeholder:text-well-stonelight text-white"
          />
          <div className="flex items-center justify-between text-xs text-well-stonelight">
            <span>{wish.length}/{MAX_LEN}</span>
            <span>$5.00 per coin</span>
          </div>

          {error && <p className="text-red-300 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-well-coin hover:bg-well-coinlight disabled:opacity-60 disabled:cursor-not-allowed text-well-dark font-semibold py-3 transition-colors"
          >
            {submitting ? 'Tossing your coin…' : 'Toss a coin — $5'}
          </button>
          <p className="text-center text-[11px] text-well-stonelight/80">
            You&apos;ll be taken to Stripe to pay securely. Your wish posts publicly only after payment succeeds.
          </p>
        </form>
      </div>

      <WishWall refreshSignal={refreshSignal} />
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <WellPage />
    </Suspense>
  );
}
