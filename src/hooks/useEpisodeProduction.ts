import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { AVAILABLE_EPISODES, loadEpisodeProduction } from '../data/production';
import { hashProduction, productionsEqual } from '../lib/productionCompare';
import { clearStored, loadStoredCopy, saveStored } from '../lib/productionStorage';

import type { EpisodeId, EpisodeProduction } from '../data/production';

export type SyncStatus = 'synced' | 'local-edits' | 'loading';

/**
 * How this browser's copy relates to the committed `scenes.json`:
 * - `current`: nothing to decide (no copy, or its edits sit on today's committed file).
 * - `changed`: the file changed in the repo after the copy was started.
 * - `unknown`: the copy predates the base fingerprint, so there is no telling.
 * Exporting a `changed` or `unknown` copy would write over whatever the repo has since gained.
 */
export type BaseStatus = 'current' | 'changed' | 'unknown';

type ProductionUpdater = EpisodeProduction | ((previous: EpisodeProduction) => EpisodeProduction);

export const SAVE_FAILED_MESSAGE =
  'Not saved: this browser would not store the edit (storage is full or blocked). Export JSON to keep your work.';

function loadFailureMessage(episode: EpisodeId, error: unknown): string {
  const reason = error instanceof Error && error.message ? ` (${error.message})` : '';
  return `Episode ${episode} could not be loaded${reason}. You may be offline, or the site was updated since this page opened.`;
}

/**
 * The Timeline's data for one episode: the committed `scenes.json`, this browser's edited copy of
 * it, and what to do when the two disagree. The episode is chosen by the caller (the URL).
 */
export function useEpisodeProduction(episodeId: EpisodeId) {
  const [production, setProductionState] = useState<EpisodeProduction | null>(null);
  const [committed, setCommitted] = useState<EpisodeProduction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [baseStatus, setBaseStatus] = useState<BaseStatus>('current');
  const [saveError, setSaveError] = useState<string | null>(null);

  const productionRef = useRef<EpisodeProduction | null>(null);
  /** The edit still to be written to storage: set by `setProduction`, cleared once written. */
  const pendingSaveRef = useRef<{ episode: EpisodeId; production: EpisodeProduction } | null>(null);
  /** The committed version a save records as its base. Held back while a conflict is unresolved. */
  const baseHashRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);
    setSaveError(null);
    setCommitted(null);
    setProductionState(null);
    setBaseStatus('current');
    productionRef.current = null;
    pendingSaveRef.current = null;

    loadEpisodeProduction(episodeId).then(
      (committedData) => {
        if (cancelled) return;
        if (!committedData) {
          setLoadError(
            `Episode ${episodeId} has no valid scenes.json, so there is nothing to show yet.`,
          );
          setIsLoading(false);
          return;
        }

        const committedHash = hashProduction(committedData);
        const stored = loadStoredCopy(episodeId);
        let resolved = committedData;
        let status: BaseStatus = 'current';
        baseHashRef.current = committedHash;
        if (stored && !productionsEqual(stored.production, committedData)) {
          resolved = stored.production;
          if (stored.baseHash !== committedHash) {
            status = stored.baseHash === null ? 'unknown' : 'changed';
            // The copy keeps the base it was started from until the viewer decides.
            baseHashRef.current = stored.baseHash;
          }
        }

        productionRef.current = resolved;
        setCommitted(committedData);
        setProductionState(resolved);
        setBaseStatus(status);
        setIsLoading(false);
      },
      (error: unknown) => {
        if (cancelled) return;
        setLoadError(loadFailureMessage(episodeId, error));
        setIsLoading(false);
      },
    );

    return () => {
      cancelled = true;
    };
  }, [episodeId, attempt]);

  const retryLoad = useCallback(() => setAttempt((count) => count + 1), []);

  const setProduction = useCallback(
    (updater: ProductionUpdater) => {
      const previous = productionRef.current;
      if (!previous) return;
      const next = typeof updater === 'function' ? updater(previous) : updater;
      productionRef.current = next;
      pendingSaveRef.current = { episode: episodeId, production: next };
      setProductionState(next);
    },
    [episodeId],
  );

  // Storage is written after the render that shows the edit, never inside a state updater, and a
  // refusal (quota, private mode) is reported instead of thrown.
  useEffect(() => {
    const pending = pendingSaveRef.current;
    if (!pending || pending.production !== production || pending.episode !== episodeId) return;
    pendingSaveRef.current = null;
    setSaveError(
      saveStored(pending.episode, pending.production, baseHashRef.current)
        ? null
        : SAVE_FAILED_MESSAGE,
    );
  }, [production, episodeId]);

  const syncStatus: SyncStatus = useMemo(() => {
    if (isLoading) return 'loading';
    if (!production || !committed) return 'synced';
    return productionsEqual(production, committed) ? 'synced' : 'local-edits';
  }, [production, committed, isLoading]);

  /** Drop this browser's edits and take the committed file. */
  const resetToCommitted = useCallback(() => {
    if (!committed) return;
    const fresh = structuredClone(committed);
    pendingSaveRef.current = null;
    productionRef.current = fresh;
    baseHashRef.current = hashProduction(committed);
    setProductionState(fresh);
    setBaseStatus('current');
    setSaveError(clearStored(episodeId) ? null : SAVE_FAILED_MESSAGE);
  }, [episodeId, committed]);

  /** Keep this browser's edits on top of today's committed file (the decision after a changed base). */
  const keepLocalCopy = useCallback(() => {
    if (!committed || !production) return;
    baseHashRef.current = hashProduction(committed);
    setBaseStatus('current');
    setSaveError(
      saveStored(episodeId, production, baseHashRef.current) ? null : SAVE_FAILED_MESSAGE,
    );
  }, [episodeId, committed, production]);

  return {
    episodeId,
    availableEpisodes: AVAILABLE_EPISODES,
    production,
    committed,
    isLoading,
    loadError,
    retryLoad,
    syncStatus,
    baseStatus,
    saveError,
    setProduction,
    resetToCommitted,
    keepLocalCopy,
  };
}
