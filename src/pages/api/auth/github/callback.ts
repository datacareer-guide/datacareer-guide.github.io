/**
 * GitHub OAuth callback. Validates the single-use state against the cookie,
 * exchanges the code for a token, reads the profile, and writes the session.
 * Every failure redirects to `/conta?erro=<code>` — never to a caller-supplied
 * URL, and never with the token or code in the URL.
 */
import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

import {
  authMode,
  buildSessionUser,
  isStateValid,
  writeSessionUser,
  type AuthEnv,
} from '@/lib/auth';

export const prerender = false;

const STATE_COOKIE = 'oauth_state';

const githubEnv = (): AuthEnv => env as unknown as AuthEnv;

interface AccessTokenResponse {
  access_token?: string;
  error?: string;
}

interface GitHubProfile {
  id: number;
  login: string;
  name: string | null;
  avatar_url: string;
}

export const GET: APIRoute = async ({ url, cookies, session, redirect }) => {
  // Credential-less mode: there is no app to complete a flow against, so the
  // callback bails out before it could touch github.com.
  if (authMode(githubEnv()) === 'development') {
    return redirect('/conta?erro=unavailable', 302);
  }

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state') ?? undefined;
  const storedState = cookies.get(STATE_COOKIE)?.value;

  // The state is single-use: clear it regardless of the outcome.
  cookies.delete(STATE_COOKIE, { path: '/api/auth/github' });

  if (!isStateValid(storedState, state)) {
    return redirect('/conta?erro=state', 302);
  }

  if (code === null || code === '') {
    return redirect('/conta?erro=code', 302);
  }

  const clientId = githubEnv().GITHUB_CLIENT_ID ?? '';
  const clientSecret = githubEnv().GITHUB_CLIENT_SECRET ?? '';
  const redirectUri = new URL('/api/auth/github/callback', url.origin).toString();

  // Exchange the code for a token. The code is sent over the wire once and
  // never logged; the token is held in a local only.
  let accessToken: string;
  try {
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
      }),
    });
    const data = (await response.json()) as AccessTokenResponse;
    if (typeof data.access_token !== 'string' || data.access_token === '') {
      return redirect('/conta?erro=exchange', 302);
    }
    accessToken = data.access_token;
  } catch {
    return redirect('/conta?erro=exchange', 302);
  }

  let profile: GitHubProfile;
  try {
    const response = await fetch('https://api.github.com/user', {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${accessToken}`,
        'User-Agent': 'linhagem',
      },
    });
    if (!response.ok) {
      return redirect('/conta?erro=profile', 302);
    }
    profile = (await response.json()) as GitHubProfile;
  } catch {
    return redirect('/conta?erro=profile', 302);
  }

  const user = buildSessionUser({
    githubId: String(profile.id),
    login: profile.login,
    name: profile.name ?? profile.login,
    avatarUrl: profile.avatar_url ?? '',
  });
  if (!session) {
    return redirect('/conta?erro=unavailable', 302);
  }
  writeSessionUser(session, user);

  return redirect('/conta', 302);
};
