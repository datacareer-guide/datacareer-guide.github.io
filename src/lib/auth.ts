/**
 * GitHub OAuth helpers. Pure and framework-free: nothing here imports Astro,
 * the Cloudflare runtime or the filesystem, so it is unit-testable in plain
 * Node and importable from the client bundle where needed.
 */

export type AuthMode = 'github' | 'development';

/** The only Cloudflare runtime surface this module cares about: the OAuth pair. */
export interface AuthEnv {
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
}

/**
 * What the session stores, and only this. The `astro-session` cookie itself
 * carries a single session id; the fields below live in the `SESSION` KV
 * namespace behind Astro's session API.
 */
export interface SessionUser {
  githubId: string;
  login: string;
  name: string;
  avatarUrl: string;
  /** Epoch milliseconds. The session is invalid once this is past. */
  expiresAt: number;
}

/** Session lifetime: 30 days. */
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

const GITHUB_AUTHORIZE_URL = 'https://github.com/login/oauth/authorize';

/** The one identity the credential-less mode ever signs. */
const DEV_GITHUB_ID = 'dev-1';

/**
 * A single-use OAuth state: 32 random bytes as 64 lowercase hex characters.
 * Nothing here is compared in constant time; the value is unguessable, the
 * comparison only has to not give up early on a length difference.
 */
export function createState(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let hex = '';
  for (const byte of bytes) hex += byte.toString(16).padStart(2, '0');
  return hex;
}

/**
 * Compares a cookie-held state against the value the callback returned. It
 * always walks the longer of the two strings so a length mismatch is not the
 * only thing that decides the answer (no early exit on length alone).
 */
export function isStateValid(
  cookieValue: string | undefined,
  queryValue: string | undefined,
): boolean {
  if (typeof cookieValue !== 'string' || typeof queryValue !== 'string') return false;
  if (cookieValue === '' || queryValue === '') return false;
  let diff = cookieValue.length ^ queryValue.length;
  const length = Math.max(cookieValue.length, queryValue.length);
  for (let i = 0; i < length; i += 1) {
    diff |= (cookieValue.charCodeAt(i) || 0) ^ (queryValue.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/** `https://github.com/login/oauth/authorize?...` with the exact four parameters. */
export function buildAuthorizeUrl({
  clientId,
  redirectUri,
  state,
}: {
  clientId: string;
  redirectUri: string;
  state: string;
}): string {
  const url = new URL(GITHUB_AUTHORIZE_URL);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('scope', 'read:user');
  url.searchParams.set('state', state);
  return url.toString();
}

/** 'github' only when both credentials are present, otherwise 'development'. */
export function authMode(env: AuthEnv): AuthMode {
  const hasClientId = typeof env.GITHUB_CLIENT_ID === 'string' && env.GITHUB_CLIENT_ID !== '';
  const hasClientSecret =
    typeof env.GITHUB_CLIENT_SECRET === 'string' && env.GITHUB_CLIENT_SECRET !== '';
  return hasClientId && hasClientSecret ? 'github' : 'development';
}

/** True for the local development identity that credential-less mode signs. */
export function isDevelopmentUser(user: SessionUser): boolean {
  return user.githubId === DEV_GITHUB_ID;
}

/**
 * Builds a session record from a GitHub profile (or the dev identity), stamping
 * the 30-day expiry. Both the real OAuth path and the credential-less path go
 * through here so the session is written identically either way.
 */
export function buildSessionUser(
  profile: { githubId: string; login: string; name: string; avatarUrl: string },
  now: number = Date.now(),
): SessionUser {
  return {
    githubId: profile.githubId,
    login: profile.login,
    name: profile.name,
    avatarUrl: profile.avatarUrl,
    expiresAt: now + SESSION_TTL_MS,
  };
}

/** Validates an assembled session record; null when it is missing, malformed or expired. */
export function sessionUser(data: unknown): SessionUser | null {
  if (typeof data !== 'object' || data === null) return null;
  const { githubId, login, name, avatarUrl, expiresAt } = data as Record<string, unknown>;
  if (typeof githubId !== 'string' || githubId === '') return null;
  if (typeof login !== 'string' || login === '') return null;
  if (typeof name !== 'string') return null;
  if (typeof avatarUrl !== 'string') return null;
  if (typeof expiresAt !== 'number' || !Number.isFinite(expiresAt)) return null;
  if (expiresAt <= Date.now()) return null;
  return { githubId, login, name, avatarUrl, expiresAt };
}

/** The slice of Astro's session API `writeSessionUser` needs. */
export interface SessionWriter {
  set: (key: string, value: unknown) => void;
}

/** The slice of Astro's session API `readSessionUser` needs. */
export interface SessionReader {
  get: (key: string) => Promise<unknown>;
}

/** Writes the five session fields through the shared session object. */
export function writeSessionUser(session: SessionWriter, user: SessionUser): void {
  session.set('githubId', user.githubId);
  session.set('login', user.login);
  session.set('name', user.name);
  session.set('avatarUrl', user.avatarUrl);
  session.set('expiresAt', user.expiresAt);
}

/** Reads the five session fields back and validates them. */
export async function readSessionUser(session: SessionReader): Promise<SessionUser | null> {
  const raw = {
    githubId: await session.get('githubId'),
    login: await session.get('login'),
    name: await session.get('name'),
    avatarUrl: await session.get('avatarUrl'),
    expiresAt: await session.get('expiresAt'),
  };
  return sessionUser(raw);
}
