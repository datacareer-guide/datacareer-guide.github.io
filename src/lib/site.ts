/**
 * One place for the repository address.
 *
 * The organisation may be renamed (the brand is Linhagem, the org is not yet),
 * so nothing else should hard-code it. Change `REPO_OWNER` and `REPO_NAME` here
 * and every link in the site follows: the footer licence, the contributors page,
 * the privacy contact, the "edit this page" links and the waitlist fallback.
 */

export const REPO_OWNER = 'linhagem-tech';
export const REPO_NAME = 'site';
export const REPO_BRANCH = 'main';

/** `github.com/<owner>/<repo>`, for prose that names the repository. */
export const REPO_HANDLE = `github.com/${REPO_OWNER}/${REPO_NAME}`;

/** `https://github.com/<owner>/<repo>` */
export const REPO_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}`;

/** A file in the repository, as the GitHub web UI shows it. */
export function repoFileUrl(path: string): string {
  const clean = path.replace(/^\/+/, '');
  return `${REPO_URL}/blob/${REPO_BRANCH}/${clean}`;
}

/**
 * The date the site is meant to be presentable. It appears on the home band and
 * on the about page, from here, so the two cannot drift.
 */
export const LAUNCH_DATE = '2027-01-08';

export function launchLabel(locale: 'pt' | 'en'): string {
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${LAUNCH_DATE}T12:00:00Z`));
}
