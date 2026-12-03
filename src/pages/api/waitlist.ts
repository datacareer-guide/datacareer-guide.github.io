/**
 * The waitlist endpoint. It is the site's first dynamic route: everything else
 * is prerendered, this one runs on the Worker and writes to D1.
 */
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

import { normalizeEmail, validateEmail, WAITLIST_OPEN } from '@/lib/waitlist';

export const prerender = false;

const json = (body: unknown, status: number): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

export const POST: APIRoute = async ({ request }) => {
  if (!WAITLIST_OPEN) {
    return json({ ok: false, error: 'closed' }, 503);
  }

  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: 'invalid-body' }, 400);
  }

  // Honeypot: a filled field means a bot. Answer like a success and store nothing.
  if (typeof payload.website === 'string' && payload.website.trim() !== '') {
    return json({ ok: true }, 202);
  }

  const email = normalizeEmail(String(payload.email ?? ''));
  if (!validateEmail(email)) {
    return json({ ok: false, error: 'invalid-email' }, 400);
  }

  const db = (env as unknown as { DB?: D1Database }).DB;
  if (db === undefined) {
    return json({ ok: false, error: 'unavailable' }, 503);
  }

  const source = typeof payload.source === 'string' ? payload.source.slice(0, 40) : null;

  try {
    await db
      .prepare(
        'insert into waitlist (email, source) values (?, ?) on conflict (email) do nothing',
      )
      .bind(email, source)
      .run();
  } catch {
    return json({ ok: false, error: 'unavailable' }, 503);
  }

  return json({ ok: true }, 202);
};

export const GET: APIRoute = () => json({ ok: false, error: 'method-not-allowed' }, 405);
