/**
 * Reads the current session for the client-side auth control in the navbar.
 * The site is static, so a prerendered page cannot know who is signed in — the
 * `AuthButton` island asks this endpoint instead.
 */
import type { APIRoute } from 'astro';

import { isDevelopmentUser, readSessionUser } from '@/lib/auth';

export const prerender = false;

export const GET: APIRoute = async ({ session }) => {
  const user = session ? await readSessionUser(session) : null;
  const body = JSON.stringify({
    user,
    development: user !== null && isDevelopmentUser(user),
  });
  return new Response(body, {
    headers: {
      'content-type': 'application/json',
      'cache-control': 'no-store',
    },
  });
};
