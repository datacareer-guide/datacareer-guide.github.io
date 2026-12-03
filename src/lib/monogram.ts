/**
 * The initials a reader sees instead of their GitHub photo.
 *
 * The navbar shows a monogram rather than `avatar_url`: loading the photo from
 * GitHub's CDN on every page view of a signed-in reader is a third-party request
 * per pageview, which is tracking in practice and costs LCP. The account page
 * still shows the real photo, once.
 */

/** Uppercase initials from a display name, falling back to the handle. */
export function monogram(name: string | null | undefined, login: string): string {
  const source = (name ?? '').trim();
  if (source !== '') {
    const words = source.split(/\s+/).filter((word) => word.length > 0);
    const first = words[0]?.[0] ?? '';
    const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : '';
    const initials = `${first}${last}`;
    if (initials !== '') return initials.toLocaleUpperCase();
  }

  const handle = login.replace(/[^a-zA-Z0-9]/g, '');
  return (handle.slice(0, 2) || '?').toLocaleUpperCase();
}
