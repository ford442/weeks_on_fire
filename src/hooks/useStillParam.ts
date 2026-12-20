import { useCallback, useMemo, useState } from 'react';

import { withViewTransition } from '../lib/viewTransition';

import { useUrlParam } from './useUrlState';

interface WithId {
  id: string;
  imageUrl?: string;
}

/**
 * The open lightbox still as `?still=<id>`, so a still is deep-linkable. Returns the stills the
 * lightbox steps through (those with an image), the open index (-1 when closed), and open /
 * close / step handlers (`all` is the fallback pool when filters hide the linked still); opening and closing run in a view transition where supported.
 * `lastOpenedId` is the card that should carry the shared `view-transition-name` while closed.
 */
export function useStillParam<T extends WithId>(items: readonly T[], all: readonly T[] = items) {
  const [stillId, setStillId] = useUrlParam('still', '');
  const [lastOpenedId, setLastOpenedId] = useState<string | null>(null);
  // A deep link to a still the current filters hide still opens, stepping through everything.
  const stills = useMemo(() => {
    const pool = !stillId || items.some((item) => item.id === stillId) ? items : all;
    return pool.filter((item) => item.imageUrl);
  }, [items, all, stillId]);
  const index = stillId ? stills.findIndex((item) => item.id === stillId) : -1;

  const open = useCallback(
    (id: string) => {
      setLastOpenedId(id);
      withViewTransition(() => setStillId(id));
    },
    [setStillId],
  );
  const close = useCallback(() => {
    withViewTransition(() => setStillId(''));
  }, [setStillId]);
  const show = useCallback(
    (next: number) => {
      const item = stills[next];
      if (!item) return;
      setLastOpenedId(item.id);
      setStillId(item.id);
    },
    [stills, setStillId],
  );

  return { stills, index, open, close, show, lastOpenedId: index >= 0 ? null : lastOpenedId };
}
