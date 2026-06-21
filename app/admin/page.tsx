'use client';

import { useEffect, useState } from 'react';

type AdminWish = {
  id: number;
  text: string;
  status: string;
  amountCents: number;
  createdAt: string;
};

const STORAGE_KEY = 'wishing_well_admin_pw';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString();
}

function statusLabel(status: string): { text: string; classes: string } {
  switch (status) {
    case 'public':
      return { text: 'Public', classes: 'bg-green-900/40 text-green-300 border-green-700/50' };
    case 'pending':
      return { text: 'Pending payment', classes: 'bg-yellow-900/40 text-yellow-300 border-yellow-700/50' };
    default:
      return { text: status, classes: 'bg-gray-800 text-gray-300 border-gray-700' };
  }
}

export default function AdminPage() {
  const [password, setPassword] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [wishes, setWishes] = useState<AdminWish[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Remember the password in this browser only, so you don't retype it every visit.
  // It is never sent anywhere except as a header on admin API requests.
  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      setPassword(saved);
      void loadWishes(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadWishes(pw: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/wishes', {
        headers: { 'x-admin-password': pw },
      });
      if (res.status === 401) {
        setError('Incorrect password.');
        setUnlocked(false);
        sessionStorage.removeItem(STORAGE_KEY);
        return;
      }
      if (!res.ok) throw new Error('Failed to load.');
      const data = await res.json();
      setWishes(data.wishes);
      setUnlocked(true);
      sessionStorage.setItem(STORAGE_KEY, pw);
    } catch {
      setError('Could not reach the server. Try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Remove this wish permanently? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/wishes?id=${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-password': password },
      });
      if (!res.ok) throw new Error('Delete failed.');
      setWishes((prev) => (prev ? prev.filter((w) => w.id !== id) : prev));
    } catch {
      setError('Could not delete that wish. Try again.');
    } finally {
      setDeletingId(null);
    }
  }

  if (!unlocked) {
    return (
      <main className="min-h-screen bg-well-dark text-white flex items-center justify-center px-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadWishes(password);
          }}
          className="w-full max-w-sm flex flex-col gap-3"
        >
          <h1 className="font-serif text-2xl text-well-coinlight text-center mb-2">
            Admin
          </h1>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            autoFocus
            className="w-full rounded-lg bg-white/[0.06] border border-white/15 focus:border-well-coin focus:outline-none px-4 py-3 text-white"
          />
          {error && <p className="text-red-300 text-sm text-center">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-well-coin hover:bg-well-coinlight disabled:opacity-60 text-well-dark font-semibold py-3 transition-colors"
          >
            {loading ? 'Checking…' : 'Enter'}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-well-dark text-white px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-serif text-2xl text-well-coinlight">Manage wishes</h1>
          <button
            onClick={() => void loadWishes(password)}
            className="text-sm text-well-stonelight hover:text-well-coinlight border border-white/15 rounded-lg px-3 py-1.5"
          >
            Refresh
          </button>
        </div>

        {error && <p className="text-red-300 text-sm mb-4">{error}</p>}

        {wishes === null && <p className="text-well-stonelight">Loading…</p>}

        {wishes !== null && wishes.length === 0 && (
          <p className="text-well-stonelight italic">No wishes yet.</p>
        )}

        <ul className="space-y-3">
          {wishes?.map((w) => {
            const badge = statusLabel(w.status);
            return (
              <li
                key={w.id}
                className="rounded-lg border border-white/10 bg-white/[0.04] px-5 py-4 flex items-start justify-between gap-4"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`text-[11px] px-2 py-0.5 rounded-full border ${badge.classes}`}>
                      {badge.text}
                    </span>
                    <span className="text-[11px] text-well-stonelight">
                      ${(w.amountCents / 100).toFixed(2)} · {formatDate(w.createdAt)}
                    </span>
                  </div>
                  <p className="font-serif text-[15px] text-well-coinlight/90 break-words">
                    &ldquo;{w.text}&rdquo;
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(w.id)}
                  disabled={deletingId === w.id}
                  className="shrink-0 text-sm text-red-300 hover:text-red-200 border border-red-700/40 hover:border-red-500/60 rounded-lg px-3 py-1.5 disabled:opacity-50 transition-colors"
                >
                  {deletingId === w.id ? 'Removing…' : 'Remove'}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
