import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('session_id');

  // If a session_id is passed, this is the post-checkout redirect checking
  // "did my specific wish get published yet?" (webhook may take a second or two).
  if (sessionId) {
    const result = await sql`
      SELECT wish_text, status, created_at
      FROM wishes
      WHERE stripe_session_id = ${sessionId}
      LIMIT 1
    `;
    const row = result.rows[0];
    if (!row) {
      return NextResponse.json({ found: false });
    }
    return NextResponse.json({
      found: true,
      published: row.status === 'public',
      wish: row.wish_text,
    });
  }

  // Otherwise, return the public wall: most recent published wishes.
  const result = await sql`
    SELECT id, wish_text, created_at
    FROM wishes
    WHERE status = 'public'
    ORDER BY created_at DESC
    LIMIT 100
  `;

  return NextResponse.json({
    wishes: result.rows.map((r) => ({
      id: r.id,
      text: r.wish_text,
      createdAt: r.created_at,
    })),
  });
}
