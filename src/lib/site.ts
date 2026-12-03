/**
 * One place for the repository address.
 *
 * The organisation may be renamed (the brand is Linhagem, the org is not yet),
 * so nothing else should hard-code it. Change `REPO_OWNER` and `REPO_NAME` here
 * and every link in the site follows: the footer licence, the contributors page,
 * the privacy contact, the "edit this page" links and the waitlist fallback.
 */

export const REPO_OWNER = 'datacareer-guide';
export const REPO_NAME = 'datacareer-guide.github.io';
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
