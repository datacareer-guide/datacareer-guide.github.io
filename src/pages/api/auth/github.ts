/**
 * GitHub OAuth entry point. In credential-less mode (no `GITHUB_CLIENT_ID` or
 * `GITHUB_CLIENT_SECRET`) it never calls GitHub: it signs a local development
 * identity through the exact same session-writing path and lands on the account
 * page, with every surface labelling that identity as development.
 */
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

import {
  authMode,
  buildAuthorizeUrl,
  buildSessionUser,
  createState,
  writeSessionUser,
  type AuthEnv,
} from '@/lib/auth';

export const prerender = false;

const STATE_COOKIE = 'oauth_state';
/** 10 minutes, in seconds — the state is single-use and short-lived. */
const STATE_MAX_AGE = 10 * 60;

const githubEnv = (): AuthEnv => env as unknown as AuthEnv;

export const GET: APIRoute = ({ url, cookies, session, redirect }) => {
  const mode = authMode(githubEnv());

  if (mode === 'development') {
    // No real OAuth app: skip GitHub entirely and sign the local dev identity.
    if (!session) {
      return redirect('/conta?erro=unavailable', 302);
    }
    const user = buildSessionUser({
      githubId: 'dev-1',
      login: 'dev',
      name: 'Desenvolvedor',
      avatarUrl: '',
    });
    writeSessionUser(session, user);
    return redirect('/conta', 302);
  }

  const clientId = githubEnv().GITHUB_CLIENT_ID;
  const state = createState();

  // Single-use state cookie. Secure only on https; the callback reads it back.
  cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: url.protocol === 'https:',
    path: '/api/auth/github',
    maxAge: STATE_MAX_AGE,
  });

  const redirectUri = new URL('/api/auth/github/callback', url.origin).toString();
  const authorizeUrl = buildAuthorizeUrl({
    clientId: clientId ?? '',
    redirectUri,
    state,
  });
  return redirect(authorizeUrl, 302);
};
