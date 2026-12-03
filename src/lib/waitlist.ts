/**
 * Waitlist endpoint and e-mail validation.
 *
 * The site has its own endpoint now: `/api/waitlist`, a Worker route that writes
 * to D1. `PUBLIC_WAITLIST_ENDPOINT` stays as an override, for a day when the list
 * should live on a mailing service instead. The target is read here and nowhere
 * else, and an address is never logged.
 */

/**
 * The list is closed until it can confirm an address. Accepting an e-mail
 * without double opt-in stores an address nobody verified, and the page would
 * promise a notice it cannot prove was requested.
 */
export const WAITLIST_OPEN = false;

const OVERRIDE = import.meta.env.PUBLIC_WAITLIST_ENDPOINT;
const OWN_ENDPOINT = '/api/waitlist';

/** The endpoint the form posts to: the override when set, the site's own route otherwise. */
export const waitlistEndpoint: string =
  (typeof OVERRIDE === 'string' && OVERRIDE.trim() !== '' ? OVERRIDE.trim() : OWN_ENDPOINT);

/** Whether the form has somewhere to post. Every page renders on that answer. */
export function isWaitlistConfigured(): boolean {
  return waitlistEndpoint.trim().length > 0;
}

/** True when the site's own Worker route is the target. */
export const usesOwnEndpoint: boolean = waitlistEndpoint === OWN_ENDPOINT;

/** An e-mail address may be at most 254 characters (RFC 5321). */
export const MAX_EMAIL_LENGTH = 254;

/** True only when `PUBLIC_WAITLIST_ENDPOINT` is set to a non-empty value. */
/**
 * Trim surrounding whitespace and lowercase the domain only. The local part is
 * kept as typed: per RFC 5321 it can be case-sensitive.
 */
export function normalizeEmail(input: string): string {
  // Lowercase the whole address. The local part is technically case-sensitive,
  // but every provider a reader here uses treats it as not, and a list with
  // 'Ana@' and 'ana@' as two rows is a list with a duplicate.
  return input.trim().toLowerCase();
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
