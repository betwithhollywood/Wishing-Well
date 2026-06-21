import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { isAuthorized } from '@/lib/adminAuth';

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  // Show everything, newest first, so you can see pending/abandoned ones too,
  // not just the ones that made it to the public wall.
  const result = await sql`
    SELECT id, wish_text, status, amount_cents, created_at
    FROM wishes
    ORDER BY created_at DESC
    LIMIT 500
  `;

  return NextResponse.json({
    wishes: result.rows.map((r) => ({
      id: r.id,
      text: r.wish_text,
      status: r.status,
      amountCents: r.amount_cents,
      createdAt: r.created_at,
    })),
  });
}

export async function DELETE(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get('id');
  if (!id || !/^\d+$/.test(id)) {
    return NextResponse.json({ error: 'A valid wish id is required.' }, { status: 400 });
  }

  await sql`DELETE FROM wishes WHERE id = ${id}`;

  return NextResponse.json({ deleted: true });
}
