import { NextRequest } from 'next/server';

// Checks the admin password sent by the client against the server-side secret.
// The secret never ships to the browser -- it only lives in this env var.
export function isAuthorized(req: NextRequest): boolean {
  const provided = req.headers.get('x-admin-password');
  const actual = process.env.ADMIN_PASSWORD;

  if (!actual) {
    // If no password is configured, deny by default rather than leaving the
    // admin panel wide open by accident.
    return false;
  }
  return provided === actual;
}
