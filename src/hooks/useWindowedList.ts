import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export const WINDOW_BATCH_SIZE = 32;

/** Mount batches near the viewport, with a manual control and a full-render fallback. */
export function useWindowedList(total: number, minimum = 0, resetKey = '') {
  const [windowState, setWindowState] = useState({ key: resetKey, limit: WINDOW_BATCH_SIZE });
  if (windowState.key !== resetKey) {
    setWindowState({ key: resetKey, limit: WINDOW_BATCH_SIZE });
  }
  const limit = windowState.key === resetKey ? windowState.limit : WINDOW_BATCH_SIZE;
  const [sentinel, setSentinel] = useState<HTMLButtonElement | null>(null);
  const [list, setListElement] = useState<HTMLElement | null>(null);
  const pendingFocus = useRef<{ index: number; key: string } | null>(null);
  const supported = typeof IntersectionObserver !== 'undefined';
  const count = supported ? Math.min(total, Math.max(limit, minimum)) : total;
  const hasMore = count < total;
  const extend = useCallback(
    () =>
      setWindowState((current) => ({
        key: resetKey,
        limit:
          Math.max(current.key === resetKey ? current.limit : WINDOW_BATCH_SIZE, count) +
          WINDOW_BATCH_SIZE,
      })),
    [count, resetKey],
  );
  const loadMore = useCallback(() => {
    pendingFocus.current = { index: count, key: resetKey };
    extend();
  }, [count, extend, resetKey]);

  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;
    if (pending.key !== resetKey) {
      pendingFocus.current = null;
      return;
    }
    if (count <= pending.index) return;
    const index = pending.index;
    const target = list?.children[index]?.querySelector<HTMLElement>(
      'a, button, input, select, textarea',
    );
    if (!target) return;
    pendingFocus.current = null;
    target.focus();
  }, [count, list, resetKey]);

  useEffect(() => {
    if (!supported || !sentinel || !hasMore) return;
    let active = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (active && entries.some((entry) => entry.isIntersecting)) {
          active = false;
          observer.disconnect();
          pendingFocus.current = null;
          extend();
        }
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(sentinel);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [extend, hasMore, sentinel, supported]);

  return {
    count,
    hasMore,
    loadMore,
    setListElement: setListElement,
    sentinelRef: setSentinel,
    supported,
  };
}
