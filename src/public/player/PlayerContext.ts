import { createContext, useContext, useSyncExternalStore } from 'react';

import type { PlayerEngine, PlayerSnapshot } from './playerEngine';

/** The public player's engine, provided by `PlayerProvider` in `PublicLayout`. */
export const PlayerContext = createContext<PlayerEngine | null>(null);

export function usePlayer(): PlayerEngine {
  const engine = useContext(PlayerContext);
  if (!engine) throw new Error('usePlayer must be used within a PlayerProvider');
  return engine;
}

/** The player's state; re-renders on every change (including time, ~4 times a second). */
export function usePlayerSnapshot(): PlayerSnapshot {
  const engine = usePlayer();
  return useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot);
}
