import { useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';

import { useEscapeKey } from '../hooks/useEscapeKey';
import { useModalFocus } from '../hooks/useModalFocus';
import { useZoomPan } from '../hooks/useZoomPan';
import { placeholderUrl } from '../lib/stillPlaceholder';
import { stillTransitionName } from '../lib/viewTransition';

import PromptCard from './PromptCard';
import RelatedLinks from './RelatedLinks';
import StatusBadge from './StatusBadge';

import type { FilmScene } from '../data/films';

interface LightboxProps {
  /** The stills the viewer can step through, in grid order. */
  scenes: readonly FilmScene[];
  /** Which one is open. */
  index: number;
  onIndexChange: (index: number) => void;
  copiedKey: string | null;
  onClose: () => void;
  onCopy: (text: string, label: string, key: string) => void;
}

/** Warms the HTTP cache for a neighbour (the browser dedupes repeat requests). */
function preload(url: string | undefined) {
  if (!url || typeof Image === 'undefined') return;
  const image = new Image();
  image.decoding = 'async';
  image.src = url;
}

/** Keys that belong to a text field, not to the lightbox. */
function typing(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  );
}

/**
 * A still, full size: ← / → (or swipe) step through `scenes`, Esc closes, pinch / Ctrl-wheel /
 * + and − zoom, a double tap toggles 2.5×, drag pans while zoomed, 0 resets. Focus stays inside
 * and returns to the opener on close; the neighbours preload. The caption carries the status
 * badge and the still's "Appears in" links.
 */
export default function Lightbox({
  scenes,
  index,
  onIndexChange,
  copiedKey,
  onClose,
  onCopy,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const count = scenes.length;
  const scene = scenes[index];
  const step = useCallback(
    (delta: number) => {
      if (count < 2) return;
      onIndexChange((index + delta + count) % count);
    },
    [count, index, onIndexChange],
  );
  const { view, reset, zoomBy, toggleZoom, handlers, transform } = useZoomPan({
    onSwipe: (direction) => step(-direction),
  });

  useEscapeKey(onClose);
  useModalFocus(dialogRef);

  // A new still starts at 1×.
  useEffect(reset, [scene?.id, reset]);

  useEffect(() => {
    if (count < 2) return;
    preload(scenes[(index + 1) % count]?.imageUrl);
    preload(scenes[(index - 1 + count) % count]?.imageUrl);
  }, [scenes, index, count]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || typing(event.target)) return;
      const action: Record<string, () => void> = {
        ArrowRight: () => step(1),
        ArrowLeft: () => step(-1),
        '+': () => zoomBy(1.5),
        '=': () => zoomBy(1.5),
        '-': () => zoomBy(1 / 1.5),
        '0': reset,
      };
      const run = action[event.key];
      if (!run || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      run();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [step, zoomBy, reset]);

  if (!scene) return null;
  const blur = placeholderUrl(scene.imagePicture?.placeholder);
  const zoomed = view.scale > 1;

  return (
    <div
      className="fixed inset-0 z-50 flex bg-black/92 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${scene.title} — still ${index + 1} of ${count}`}
        className="relative m-auto grid max-h-[calc(100vh-1.5rem)] w-full max-w-7xl grid-rows-[minmax(0,1fr)_auto] gap-4 overflow-hidden lg:grid-cols-[minmax(0,1.25fr)_minmax(360px,0.75fr)] lg:grid-rows-1"
      >
        <button
          type="button"
          aria-label="Close lightbox"
          onClick={onClose}
          className="absolute left-2 top-2 z-10 rounded-md bg-black/75 p-2 text-white ring-1 ring-white/15 transition hover:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-300"
        >
          <X size={20} />
        </button>

        <figure className="relative m-0 flex min-h-[280px] flex-col overflow-hidden rounded-lg border border-zinc-800 bg-black shadow-2xl shadow-black">
          {scene.imageUrl ? (
            <div
              data-testid="lightbox-stage"
              className={`relative min-h-0 flex-1 touch-none select-none overflow-hidden ${zoomed ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'}`}
              {...handlers}
            >
              <img
                key={scene.id}
                src={scene.imageUrl}
                alt={scene.title}
                draggable={false}
                decoding="async"
                width={scene.imagePicture?.img.w}
                height={scene.imagePicture?.img.h}
                style={{
                  transform,
                  viewTransitionName: stillTransitionName(scene.id),
                  backgroundImage: blur ? `url("${blur}")` : undefined,
                  backgroundSize: 'contain',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                }}
                className="h-full max-h-[62vh] w-full object-contain transition-transform duration-75 ease-out motion-reduce:transition-none lg:max-h-[calc(100vh-9rem)]"
              />
            </div>
          ) : (
            <div className="flex min-h-[280px] flex-col justify-center gap-4 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-8">
              <p className="text-sm font-semibold text-violet-300">Prompt-only suggestion</p>
              <p className="max-w-prose text-sm leading-7 text-zinc-300">{scene.prompt}</p>
            </div>
          )}

          <figcaption className="space-y-2 border-t border-zinc-800 bg-zinc-950/90 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={scene.status} size="xs" />
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-white">
                {scene.title}
              </span>
              <span className="text-xs tabular-nums text-zinc-400" aria-live="polite">
                {index + 1} / {count}
              </span>
            </div>
            <RelatedLinks type="still" id={scene.id} />
          </figcaption>

          {scene.imageUrl && (
            <div className="absolute right-3 top-3 flex gap-2">
              <button
                type="button"
                aria-label="Zoom out"
                disabled={!zoomed}
                onClick={() => zoomBy(1 / 1.5)}
                className="rounded-md bg-black/75 p-2 text-white ring-1 ring-white/15 transition hover:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-300 disabled:opacity-40"
              >
                <ZoomOut size={16} />
              </button>
              <button
                type="button"
                aria-label={zoomed ? 'Reset zoom' : 'Zoom in'}
                onClick={toggleZoom}
                className="rounded-md bg-black/75 p-2 text-white ring-1 ring-white/15 transition hover:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-300"
              >
                <ZoomIn size={16} />
              </button>
              <a
                href={scene.imageUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-black/75 px-3 py-2 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-zinc-900"
              >
                <Maximize2 size={16} />
                Open
              </a>
            </div>
          )}

          {count > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous still"
                onClick={() => step(-1)}
                className="absolute left-2 top-1/3 rounded-full bg-black/70 p-2 text-white ring-1 ring-white/15 transition hover:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-300"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                aria-label="Next still"
                onClick={() => step(1)}
                className="absolute right-2 top-1/3 rounded-full bg-black/70 p-2 text-white ring-1 ring-white/15 transition hover:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-300"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}
        </figure>

        <div className="min-h-0 overflow-auto">
          <PromptCard scene={scene} copiedKey={copiedKey} onCopy={onCopy} />
        </div>
      </div>
    </div>
  );
}
