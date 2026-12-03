/**
 * Destroys the session (cookie and KV record) and returns home.
 */
import type { APIRoute } from 'astro';

export const prerender = false;

export const POST: APIRoute = ({ session, redirect }) => {
  session?.destroy();
  return redirect('/', 302);
};
