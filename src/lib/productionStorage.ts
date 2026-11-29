import { withoutSessionMedia } from '../data/production';
import { PRODUCTION_STORAGE_SCHEMA_VERSION, parseStoredProduction } from '../schemas/production';

import type { EpisodeProduction } from '../data/production';
import type { StoredProduction } from '../schemas/production';

export { productionsEqual } from './productionCompare';

function storageKey(episode: string): string {
  return `wof:production:episode-${episode}`;
}

/** What a browser holds for an episode: the edited copy, and the committed version it started from. */
export interface StoredCopy {
  production: EpisodeProduction;
  /** `hashProduction` of the committed file when the copy was saved; null for a copy that predates it. */
  baseHash: string | null;
  savedAt: string | null;
}

export function loadStoredCopy(episode: string): StoredCopy | null {
  try {
    const raw = localStorage.getItem(storageKey(episode));
    if (!raw) return null;

    const data: unknown = JSON.parse(raw);
    const production = parseStoredProduction(data);
    if (!production) return null;
    const envelope = data as { baseHash?: unknown; savedAt?: unknown };
    return {
      production,
      baseHash: typeof envelope.baseHash === 'string' ? envelope.baseHash : null,
      savedAt: typeof envelope.savedAt === 'string' ? envelope.savedAt : null,
    };
  } catch {
    return null;
  }
}

export function loadStored(episode: string): EpisodeProduction | null {
  return loadStoredCopy(episode)?.production ?? null;
}

/**
 * Saves `production` as this browser's copy of `episode`. `baseHash` is the committed version it
 * was edited against. False when storage is full or blocked (private mode, quota): the edit then
 * lives in memory only, and the caller says so.
 */
export function saveStored(
  episode: string,
  production: EpisodeProduction,
  baseHash?: string | null,
): boolean {
  const payload: StoredProduction = {
    schemaVersion: PRODUCTION_STORAGE_SCHEMA_VERSION,
    savedAt: new Date().toISOString(),
    ...(baseHash ? { baseHash } : {}),
    // A `blob:` take dies with the tab; storing it would leave a dead link after a reload.
    production: withoutSessionMedia(production),
  };
  try {
    localStorage.setItem(storageKey(episode), JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/** Removes the saved copy; false when storage would not let it go. */
export function clearStored(episode: string): boolean {
  try {
    localStorage.removeItem(storageKey(episode));
    return true;
  } catch {
    return false;
  }
}
