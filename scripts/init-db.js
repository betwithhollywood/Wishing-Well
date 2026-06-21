// One-time setup script. Run with: npm run db:init
// Creates the `wishes` table in your Vercel Postgres database.
const { sql } = require('@vercel/postgres');

async function main() {
  console.log('Creating "wishes" table if it does not exist...');

  await sql`
    CREATE TABLE IF NOT EXISTS wishes (
      id SERIAL PRIMARY KEY,
      wish_text TEXT NOT NULL,
      stripe_session_id TEXT UNIQUE NOT NULL,
      amount_cents INTEGER NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      status TEXT NOT NULL DEFAULT 'pending'
    );
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_wishes_status_created
    ON wishes (status, created_at DESC);
  `;

  console.log('Done. The "wishes" table is ready.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
