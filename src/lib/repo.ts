/** The show's source repository, for "view on GitHub" links. One place, so a rename is one edit. */
export const REPO_BASE = 'https://github.com/ford442/weeks_on_fire';

/** GitHub blob URL for a repo-relative path on `main`. */
export function repoBlobUrl(path: string): string {
  return `${REPO_BASE}/blob/main/${path.replace(/^\//, '')}`;
}
