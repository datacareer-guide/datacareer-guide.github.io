import { describe, expect, it } from 'vitest';

import { MAX_EMAIL_LENGTH, normalizeEmail, validateEmail } from '@/lib/waitlist';

describe('normalizeEmail', () => {
  it('trims surrounding whitespace', () => {
    expect(normalizeEmail('  ana@example.com  ')).toBe('ana@example.com');
  });

  it('lowercases the domain but not the local part', () => {
    expect(normalizeEmail('Ana@Example.COM')).toBe('Ana@example.com');
  });

  it('returns the input unchanged when there is no @ to split on', () => {
    expect(normalizeEmail('not-an-address')).toBe('not-an-address');
  });
});

describe('validateEmail', () => {
  it('rejects an empty string', () => {
    expect(validateEmail('')).toBe(false);
    expect(validateEmail('   ')).toBe(false);
  });

  it('accepts a normal address surrounded by whitespace (trims first)', () => {
    expect(validateEmail('  ana@example.com  ')).toBe(true);
  });

  it('rejects an address without an @', () => {
    expect(validateEmail('anaexample.com')).toBe(false);
  });

  it('rejects an address whose domain has no dot', () => {
    expect(validateEmail('ana@example')).toBe(false);
  });

  it('rejects an address over 254 characters', () => {
    const over = `${'a'.repeat(243)}@example.com`;
    expect(over.length).toBeGreaterThan(MAX_EMAIL_LENGTH);
    expect(validateEmail(over)).toBe(false);
  });

  it('accepts a normal address in either case', () => {
    expect(validateEmail('ana@example.com')).toBe(true);
    expect(validateEmail('ANA@EXAMPLE.COM')).toBe(true);
  });

  it('rejects a second @', () => {
    expect(validateEmail('ana@foo@example.com')).toBe(false);
  });

  it('rejects an empty local part or domain', () => {
    expect(validateEmail('@example.com')).toBe(false);
    expect(validateEmail('ana@')).toBe(false);
  });

  it('rejects a domain with a leading or trailing dot', () => {
    expect(validateEmail('ana@.example.com')).toBe(false);
    expect(validateEmail('ana@example.com.')).toBe(false);
  });
});
