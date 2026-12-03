/**
 * Waitlist endpoint and e-mail validation.
 *
 * The submission target lives in exactly one place — `PUBLIC_WAITLIST_ENDPOINT`,
 * read here and nowhere else. When it is empty the form must not post and shows
 * the "not configured" state instead of pretending the list is open. No
 * third-party URL is hard-coded, and an address is never logged.
 */

const configured = import.meta.env.PUBLIC_WAITLIST_ENDPOINT;

/** The configured endpoint, or `''` when the owner has not set one. */
export const waitlistEndpoint: string = typeof configured === 'string' ? configured.trim() : '';

/** An e-mail address may be at most 254 characters (RFC 5321). */
export const MAX_EMAIL_LENGTH = 254;

/** True only when `PUBLIC_WAITLIST_ENDPOINT` is set to a non-empty value. */
export function isWaitlistConfigured(): boolean {
  return waitlistEndpoint.length > 0;
}

/**
 * Trim surrounding whitespace and lowercase the domain only. The local part is
 * kept as typed: per RFC 5321 it can be case-sensitive.
 */
export function normalizeEmail(input: string): string {
  const value = input.trim();
  const at = value.lastIndexOf('@');
  if (at === -1) return value;
  return `${value.slice(0, at)}@${value.slice(at + 1).toLowerCase()}`;
}

/**
 * Reject anything that is not a plausible single address: empty, over 254
 * characters, missing `@`, more than one `@`, an empty local part or domain, or
 * a domain with no dot (or a dot at either edge).
 */
export function validateEmail(input: string): boolean {
  const value = input.trim();
  if (value.length === 0 || value.length > MAX_EMAIL_LENGTH) return false;

  const at = value.indexOf('@');
  if (at === -1) return false;
  if (value.indexOf('@', at + 1) !== -1) return false;

  const local = value.slice(0, at);
  const domain = value.slice(at + 1);
  if (local.length === 0 || domain.length === 0) return false;
  if (!domain.includes('.')) return false;
  if (domain.startsWith('.') || domain.endsWith('.')) return false;
  return true;
}
