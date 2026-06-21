'use client';

import { useEffect, useState } from 'react';

type Wish = {
  id: number;
  text: string;
  createdAt: string;
};

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function WishWall({ refreshSignal }: { refreshSignal: number }) {
  const [wishes, setWishes] = useState<Wish[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setError(false);
    fetch('/api/wishes')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load');
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setWishes(data.wishes);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshSignal]);

  return (
    <section className="w-full max-w-2xl mx-auto px-4 pb-24">
      <h2 className="text-center text-well-coinlight/70 font-serif text-lg tracking-wide mb-6">
        Wishes cast by others
      </h2>

      {error && (
        <p className="text-center text-well-stonelight text-sm">
          The wall couldn&apos;t be reached right now. Refresh to try again.
        </p>
      )}

      {wishes === null && !error && (
        <div className="space-y-3" aria-label="Loading wishes">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-14 rounded-lg bg-white/5 animate-pulse"
            />
          ))}
        </div>
      )}

      {wishes !== null && wishes.length === 0 && (
        <p className="text-center text-well-stonelight text-sm italic">
          The well is quiet. Be the first to make a wish.
        </p>
      )}

      <ul className="space-y-3">
        {wishes?.map((w) => (
          <li
            key={w.id}
            className="rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-sm px-5 py-4 animate-fade-up"
          >
            <p className="font-serif text-well-coinlight/90 text-[15px] leading-relaxed break-words">
              &ldquo;{w.text}&rdquo;
            </p>
            <p className="text-xs text-well-stonelight mt-2 tracking-wide">
              {timeAgo(w.createdAt)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
