import { describe, expect, it } from 'vitest';

import {
  advance,
  createQueue,
  currentId,
  cycleRepeat,
  jumpTo,
  peekNext,
  restoreQueue,
  retreat,
  setShuffle,
  upcomingIds,
  type QueueState,
} from './playerQueue';

/** A deterministic `Math.random` stand-in (mulberry32). */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ids = ['a', 'b', 'c', 'd'];
const make = (options: Parameters<typeof createQueue>[2] = {}, start = 'a'): QueueState => {
  const queue = createQueue(ids, start, options);
  if (!queue) throw new Error('expected a queue');
  return queue;
};

/** Every id the queue plays from where it is until it runs out (or `limit` steps). */
function playThrough(queue: QueueState, limit = 10): string[] {
  const played: string[] = [];
  let state: QueueState | null = queue;
  while (state && played.length < limit) {
    played.push(currentId(state) ?? '?');
    state = advance(state, { auto: true });
  }
  return played;
}

describe('playerQueue', () => {
  it('starts at the requested id and plays the source order to the end', () => {
    const queue = make({}, 'b');
    expect(currentId(queue)).toBe('b');
    expect(playThrough(queue)).toEqual(['b', 'c', 'd']);
    expect(upcomingIds(queue)).toEqual(['c', 'd']);
  });

  it('falls back to the first track for an unknown start id, and has no queue for no ids', () => {
    expect(currentId(make({}, 'zzz'))).toBe('a');
    expect(createQueue([])).toBeNull();
    expect(createQueue(['a', 'a', 'b'])?.ids).toEqual(['a', 'b']);
  });

  it('repeat all wraps both ways; repeat off stops and holds the first track', () => {
    const all = make({ repeat: 'all' }, 'd');
    expect(currentId(advance(all, { auto: true }) as QueueState)).toBe('a');
    expect(currentId(retreat(make({ repeat: 'all' })))).toBe('d');
    expect(advance(make({}, 'd'), { auto: false })).toBeNull();
    expect(currentId(retreat(make()))).toBe('a');
    expect(upcomingIds(make({ repeat: 'all' }, 'c'))).toEqual(['d', 'a', 'b']);
  });

  it('repeat one replays on its own but a pressed Next moves on', () => {
    const one = make({ repeat: 'one' }, 'b');
    expect(currentId(advance(one, { auto: true }) as QueueState)).toBe('b');
    expect(currentId(advance(one, { auto: false }) as QueueState)).toBe('c');
    expect(peekNext(one)).toBe('b');
  });

  it('peeks the track worth preloading', () => {
    expect(peekNext(make({}, 'a'))).toBe('b');
    expect(peekNext(make({}, 'd'))).toBeUndefined();
    expect(peekNext(make({ repeat: 'all' }, 'd'))).toBe('a');
  });

  it('shuffles every track exactly once, current first, reproducibly for a seed', () => {
    const queue = make({ shuffle: true, rng: seeded(7) }, 'c');
    const played = playThrough(queue);
    expect(played[0]).toBe('c');
    expect([...played].sort()).toEqual(ids);
    expect(playThrough(make({ shuffle: true, rng: seeded(7) }, 'c'))).toEqual(played);
  });

  it('toggling shuffle keeps the current track and restores source order when turned off', () => {
    const queue = jumpTo(make(), 'c');
    const shuffled = setShuffle(queue, true, seeded(3));
    expect(currentId(shuffled)).toBe('c');
    expect(shuffled.position).toBe(0);
    const unshuffled = setShuffle(advance(shuffled, { auto: false }) as QueueState, false);
    expect(unshuffled.order).toEqual([0, 1, 2, 3]);
    expect(currentId(unshuffled)).toBe(currentId(advance(shuffled, { auto: false }) as QueueState));
  });

  it('jumps within the queue and ignores unknown ids', () => {
    expect(currentId(jumpTo(make(), 'd'))).toBe('d');
    const queue = make();
    expect(jumpTo(queue, 'nope')).toBe(queue);
  });

  it('cycles repeat off → all → one → off', () => {
    const modes = [make()];
    for (let i = 0; i < 3; i += 1) modes.push(cycleRepeat(modes.at(-1) as QueueState));
    expect(modes.map((queue) => queue.repeat)).toEqual(['off', 'all', 'one', 'off']);
  });

  it('round-trips through JSON', () => {
    const queue = make({
      shuffle: true,
      repeat: 'all',
      rng: seeded(1),
      context: { label: 'X', path: '/x' },
    });
    const restored = restoreQueue(JSON.parse(JSON.stringify(queue)), () => true);
    expect(restored).toEqual(queue);
  });

  it('drops ids the catalog no longer knows and lands on the next survivor', () => {
    const queue = jumpTo(make(), 'b');
    const restored = restoreQueue(JSON.parse(JSON.stringify(queue)), (id) => id !== 'b');
    expect(restored?.ids).toEqual(['a', 'c', 'd']);
    expect(restored && currentId(restored)).toBe('c');
    expect(restoreQueue(queue, () => false)).toBeNull();
  });

  it('refuses malformed storage', () => {
    for (const raw of [
      null,
      'queue',
      { ...make(), order: [0, 0, 1, 2] },
      { ...make(), order: [0, 1] },
      { ...make(), repeat: 'sometimes' },
      { ...make(), ids: [1, 2, 3, 4] },
    ]) {
      expect(restoreQueue(raw, () => true)).toBeNull();
    }
  });
});
