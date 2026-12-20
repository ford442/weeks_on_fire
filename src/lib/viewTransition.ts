import { flushSync } from 'react-dom';

const REDUCED = '(prefers-reduced-motion: reduce)';

/** True when the browser has `document.startViewTransition` and the viewer has not asked for less motion. */
export function viewTransitionsEnabled(): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;
  if (typeof document.startViewTransition !== 'function') return false;
  return !window.matchMedia?.(REDUCED).matches;
}

/**
 * Runs a React state update inside a view transition (flushed synchronously so the browser
 * snapshots the new DOM), or just runs it where transitions are missing or motion is reduced.
 */
export function withViewTransition(update: () => void): void {
  if (!viewTransitionsEnabled()) {
    update();
    return;
  }
  document.startViewTransition(() => flushSync(update));
}

/** A CSS `view-transition-name` for a still, shared by its card and the open lightbox image. */
export function stillTransitionName(id: string): string {
  return `still-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
}

/**
 * List → detail on one page: morphs `source` (the clicked card's still) into whatever element
 * carries `data-vt-target="<name>"` after `update` (the detail panel's still). Names are set by
 * hand around the snapshot, so only one element has the name in each of the old and new states.
 */
export function transitionFrom(
  source: Element | null | undefined,
  name: string,
  update: () => void,
): void {
  if (!viewTransitionsEnabled() || !(source instanceof HTMLElement)) {
    update();
    return;
  }
  const targets = () => document.querySelectorAll<HTMLElement>(`[data-vt-target="${name}"]`);
  targets().forEach((element) => (element.style.viewTransitionName = 'none'));
  source.style.viewTransitionName = name;
  const transition = document.startViewTransition(() => {
    source.style.viewTransitionName = '';
    flushSync(update);
    targets().forEach((element) => (element.style.viewTransitionName = name));
  });
  void transition.finished.finally(() => {
    targets().forEach((element) => (element.style.viewTransitionName = ''));
  });
}
