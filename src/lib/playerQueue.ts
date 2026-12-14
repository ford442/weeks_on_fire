/**
 * The public player's queue as plain data: what plays, in what order, and what comes next. No DOM,
 * no audio, no clock: the engine (`src/public/player/playerEngine.ts`) holds one `QueueState` and
 * replaces it through these functions, and `sessionStorage` holds its JSON.
 */

export type RepeatMode = 'off' | 'all' | 'one';
export const REPEAT_MODES: readonly RepeatMode[] = ['off', 'all', 'one'];

/** Where the queue came from, for the player's "Playing from …" link. */
export interface QueueContext {
  label: string;
  path: string;
}

export interface QueueState {
  /** Track ids in source order (the album's or list's own order). */
  ids: readonly string[];
  /** Play order: indices into `ids`. The identity unless shuffled. */
  order: readonly number[];
  /** Index into `order` of the current track. */
  position: number;
  shuffle: boolean;
  repeat: RepeatMode;
  context?: QueueContext;
}

/** `Math.random`-shaped: a number in [0, 1). Pass a seeded one to replay a shuffle. */
export type Rng = () => number;

const identity = (length: number) => Array.from({ length }, (_, index) => index);

/** Fisher–Yates over `items`, with `first` (an index into `ids`) moved to the front. */
function shuffledOrder(length: number, first: number, rng: Rng): number[] {
  const rest = identity(length).filter((index) => index !== first);
  for (let i = rest.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [rest[i], rest[j]] = [rest[j] as number, rest[i] as number];
  }
  return first >= 0 && first < length ? [first, ...rest] : rest;
}

/**
 * A queue over `ids` starting at `startId` (the first id when missing or unknown). Duplicate ids
 * keep their first occurrence: a track id names one row.
 */
export function createQueue(
  ids: readonly string[],
  startId?: string,
  options: { shuffle?: boolean; repeat?: RepeatMode; context?: QueueContext; rng?: Rng } = {},
): QueueState | null {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return null;
  const start = Math.max(0, startId === undefined ? 0 : unique.indexOf(startId));
  const shuffle = options.shuffle ?? false;
  const order = shuffle
    ? shuffledOrder(unique.length, start, options.rng ?? Math.random)
    : identity(unique.length);
  return {
    ids: unique,
    order,
    position: shuffle ? 0 : start,
    shuffle,
    repeat: options.repeat ?? 'off',
    ...(options.context ? { context: options.context } : {}),
  };
}

export function currentId(queue: QueueState): string | undefined {
  const index = queue.order[queue.position];
  return index === undefined ? undefined : queue.ids[index];
}

/**
 * The queue after the current track. `auto` is a track ending on its own: only then does
 * `repeat: 'one'` replay it (a pressed Next always moves on). `null` means the queue has run out
 * (repeat off, last track).
 */
export function advance(queue: QueueState, { auto }: { auto: boolean }): QueueState | null {
  if (auto && queue.repeat === 'one') return queue;
  const next = queue.position + 1;
  if (next < queue.order.length) return { ...queue, position: next };
  return queue.repeat === 'off' ? null : { ...queue, position: 0 };
}

/** The queue one track back; the first track stays put unless the queue repeats. */
export function retreat(queue: QueueState): QueueState {
  if (queue.position > 0) return { ...queue, position: queue.position - 1 };
  return queue.repeat === 'off' ? queue : { ...queue, position: queue.order.length - 1 };
}

/** The id that plays when the current track ends by itself: the one worth preloading. */
export function peekNext(queue: QueueState): string | undefined {
  const next = advance(queue, { auto: true });
  return next ? currentId(next) : undefined;
}

/** Moves to `id`, keeping the order. Unknown ids leave the queue as it is. */
export function jumpTo(queue: QueueState, id: string): QueueState {
  const index = queue.ids.indexOf(id);
  const position = queue.order.indexOf(index);
  return index < 0 || position < 0 ? queue : { ...queue, position };
}

/**
 * Turns shuffle on (the current track first, the rest shuffled after it) or off (back to source
 * order, still on the current track).
 */
export function setShuffle(
  queue: QueueState,
  shuffle: boolean,
  rng: Rng = Math.random,
): QueueState {
  if (shuffle === queue.shuffle) return queue;
  const current = queue.order[queue.position] ?? 0;
  if (shuffle) {
    return { ...queue, shuffle, order: shuffledOrder(queue.ids.length, current, rng), position: 0 };
  }
  return { ...queue, shuffle, order: identity(queue.ids.length), position: current };
}

/** off → all → one → off. */
export function cycleRepeat(queue: QueueState): QueueState {
  const index = REPEAT_MODES.indexOf(queue.repeat);
  return { ...queue, repeat: REPEAT_MODES[(index + 1) % REPEAT_MODES.length] ?? 'off' };
}

/** Ids after the current one, in play order (wrapping when the queue repeats). */
export function upcomingIds(queue: QueueState): string[] {
  const after = queue.order.slice(queue.position + 1);
  const wrapped = queue.repeat === 'all' ? queue.order.slice(0, queue.position) : [];
  return [...after, ...wrapped].flatMap((index) => queue.ids[index] ?? []);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * A queue read back from storage, or `null` if it is malformed. Ids the catalog no longer knows
 * are dropped (a deploy can remove a track between visits); if the current one went, the queue
 * starts at the next surviving track.
 */
export function restoreQueue(raw: unknown, isKnown: (id: string) => boolean): QueueState | null {
  if (!isRecord(raw)) return null;
  const { ids, order, position, shuffle, repeat, context } = raw;
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === 'string')) return null;
  if (!Array.isArray(order) || !order.every((n) => Number.isInteger(n))) return null;
  if (typeof position !== 'number' || typeof shuffle !== 'boolean') return null;
  if (!REPEAT_MODES.includes(repeat as RepeatMode)) return null;
  const sourceIds = ids;
  const sourceOrder = order as number[];
  if (
    sourceOrder.length !== sourceIds.length ||
    new Set(sourceOrder).size !== sourceOrder.length ||
    sourceOrder.some((n) => n < 0 || n >= sourceIds.length)
  ) {
    return null;
  }

  const keptIds = sourceIds.filter(isKnown);
  if (keptIds.length === 0) return null;
  const remap = new Map(keptIds.map((id, index) => [id, index]));
  const keptOrder = sourceOrder.flatMap((n) => {
    const id = sourceIds[n];
    const index = id === undefined ? undefined : remap.get(id);
    return index === undefined ? [] : [index];
  });
  // The first surviving track at or after the old position, in play order.
  const survivorsBefore = sourceOrder
    .slice(0, Math.max(0, Math.min(position, sourceOrder.length)))
    .filter((n) => isKnown(sourceIds[n] ?? '')).length;
  const restoredContext =
    isRecord(context) && typeof context.label === 'string' && typeof context.path === 'string'
      ? { context: { label: context.label, path: context.path } }
      : {};
  return {
    ids: keptIds,
    order: keptOrder,
    position: Math.min(survivorsBefore, keptOrder.length - 1),
    shuffle,
    repeat: repeat as RepeatMode,
    ...restoredContext,
  };
}
