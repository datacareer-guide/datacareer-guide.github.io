import { describe, expect, it } from 'vitest';

import {
  authMode,
  buildAuthorizeUrl,
  createState,
  isDevelopmentUser,
  isStateValid,
  sessionUser,
} from '@/lib/auth';

describe('createState', () => {
  it('returns at least 32 hex characters', () => {
    const state = createState();
    expect(state.length).toBeGreaterThanOrEqual(32);
    expect(state).toMatch(/^[0-9a-f]+$/);
  });

  it('is unique across calls', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 1000; i += 1) seen.add(createState());
    expect(seen.size).toBe(1000);
  });
});

describe('isStateValid', () => {
  it('accepts two equal non-empty values', () => {
    expect(isStateValid('abc123', 'abc123')).toBe(true);
  });

  it('rejects a mismatch', () => {
    expect(isStateValid('abc123', 'abc124')).toBe(false);
  });

  it('rejects an empty value on either side', () => {
    expect(isStateValid('', '')).toBe(false);
    expect(isStateValid('abc', '')).toBe(false);
    expect(isStateValid('', 'abc')).toBe(false);
  });

  it('rejects a missing value on either side', () => {
    expect(isStateValid(undefined, 'abc')).toBe(false);
    expect(isStateValid('abc', undefined)).toBe(false);
    expect(isStateValid(undefined, undefined)).toBe(false);
  });
});

describe('buildAuthorizeUrl', () => {
  it('carries client_id, scope, redirect_uri and state exactly', () => {
    const url = buildAuthorizeUrl({
      clientId: 'client-id-123',
      redirectUri: 'https://linhagem.dev.br/api/auth/github/callback',
      state: 'deadbeef',
    });
    const parsed = new URL(url);
    expect(parsed.origin + parsed.pathname).toBe('https://github.com/login/oauth/authorize');
    expect(parsed.searchParams.get('client_id')).toBe('client-id-123');
    expect(parsed.searchParams.get('scope')).toBe('read:user');
    expect(parsed.searchParams.get('redirect_uri')).toBe(
      'https://linhagem.dev.br/api/auth/github/callback',
    );
    expect(parsed.searchParams.get('state')).toBe('deadbeef');
  });
});

describe('authMode', () => {
  it('is development when either credential is missing or empty', () => {
    expect(authMode({})).toBe('development');
    expect(authMode({ GITHUB_CLIENT_ID: 'id' })).toBe('development');
    expect(authMode({ GITHUB_CLIENT_SECRET: 'secret' })).toBe('development');
    expect(authMode({ GITHUB_CLIENT_ID: '', GITHUB_CLIENT_SECRET: 'secret' })).toBe(
      'development',
    );
    expect(authMode({ GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: '' })).toBe('development');
  });

  it('is github when both credentials are present', () => {
    expect(authMode({ GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'secret' })).toBe('github');
  });
});

describe('sessionUser', () => {
  it('returns a valid session user', () => {
    const user = sessionUser({
      githubId: '1',
      login: 'ana',
      name: 'Ana',
      avatarUrl: 'https://example.com/a.png',
      expiresAt: Date.now() + 1000,
    });
    expect(user?.login).toBe('ana');
    expect(user?.githubId).toBe('1');
  });

  it('rejects an expired session', () => {
    expect(
      sessionUser({
        githubId: '1',
        login: 'ana',
        name: 'Ana',
        avatarUrl: '',
        expiresAt: Date.now() - 1,
      }),
    ).toBeNull();
  });

  it('rejects a malformed shape', () => {
    expect(sessionUser(null)).toBeNull();
    expect(sessionUser('nope')).toBeNull();
    expect(sessionUser({ githubId: '1' })).toBeNull();
  });
});

describe('isDevelopmentUser', () => {
  it('marks the local development identity', () => {
    expect(
      isDevelopmentUser({
        githubId: 'dev-1',
        login: 'dev',
        name: 'Desenvolvedor',
        avatarUrl: '',
        expiresAt: Date.now() + 1000,
      }),
    ).toBe(true);
  });

  it('does not mark a real identity', () => {
    expect(
      isDevelopmentUser({
        githubId: '42',
        login: 'ana',
        name: 'Ana',
        avatarUrl: '',
        expiresAt: Date.now() + 1000,
      }),
    ).toBe(false);
  });
});
