import { routerBasename } from '../lib/basePath';

import { prefetchView } from './lazyViews';

import type { SiteView } from '../components/SiteHeader';

const detailViews: Partial<Record<string, SiteView>> = {
  songs: 'songs',
  suggestions: 'suggestions',
  scenes: 'scenes',
  cartoons: 'cartoons',
  sequences: 'sequences',
  characters: 'characters',
  episodes: 'episodes',
};

/** Warm detail chunks and full records when a visitor shows intent to follow a link. */
export function prefetchDetailLink(anchor: HTMLAnchorElement): void {
  let url: URL;
  try {
    url = new URL(anchor.href);
  } catch {
    return;
  }
  if (url.origin !== window.location.origin) return;
  const base = routerBasename().replace(/\/$/, '');
  if (base && !url.pathname.startsWith(`${base}/`)) return;
  const path = url.pathname.slice(base.length);
  const match = /^\/show\/([^/]+)\/([^/]+)\/?$/.exec(path);
  const section = match?.[1];
  const encodedId = match?.[2];
  if (!section || !encodedId) return;
  const view = detailViews[section];
  if (!view) return;

  let id: string;
  try {
    id = decodeURIComponent(encodedId);
  } catch {
    return;
  }
  prefetchView(view);
  if (view === 'songs') {
    void import('../data/songs')
      .then(({ prefetchSong }) => prefetchSong(id))
      .catch(() => undefined);
  } else if (view === 'suggestions') {
    void import('../data/suggestions')
      .then(({ prefetchCutaway }) => prefetchCutaway(id))
      .catch(() => undefined);
  }
}

/** One listener pair covers cards across lazy views without adding handlers to every card. */
export function registerDetailPrefetch(): void {
  const warm = (event: Event) => {
    if (!(event.target instanceof Element)) return;
    const anchor = event.target.closest('a[href]');
    if (anchor instanceof HTMLAnchorElement) prefetchDetailLink(anchor);
  };
  document.addEventListener('pointerover', warm);
  document.addEventListener('focusin', warm);
}
