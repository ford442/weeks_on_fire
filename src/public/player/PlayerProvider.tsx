import { lazy, Suspense, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';

import { useMediaCoordinator } from '../../contexts/MediaSessionContext';
import { publicPath } from '../../lib/basePath';

import { PlayerContext } from './PlayerContext';
import { PlayerEngine, type PlayerEngineOptions } from './playerEngine';
import { resolveTrack } from './tracks';

/** The bar and its expanded view: fetched the first time something is queued. */
const MiniPlayer = lazy(() => import('./MiniPlayer'));

/**
 * One player for the whole public site. It sits in `PublicLayout`, above the routed page, so
 * moving between Listen, Music and Recipes never unmounts the audio.
 */
export default function PlayerProvider({
  children,
  engineOptions,
}: {
  children: ReactNode;
  /** Test seam: element factory, storage, rng. */
  engineOptions?: Partial<PlayerEngineOptions>;
}) {
  const coordinator = useMediaCoordinator();
  const [engine] = useState(
    () =>
      new PlayerEngine({
        resolve: resolveTrack,
        coordinator,
        fallbackArtwork: publicPath('og-image.webp'),
        ...engineOptions,
      }),
  );

  useEffect(() => {
    engine.attach();
    return () => engine.detach();
  }, [engine]);

  const hasTrack = useSyncExternalStore(
    engine.subscribe,
    () => engine.getSnapshot().track !== null,
    () => false,
  );

  return (
    <PlayerContext.Provider value={engine}>
      {children}
      {hasTrack && (
        <Suspense fallback={null}>
          <MiniPlayer />
        </Suspense>
      )}
    </PlayerContext.Provider>
  );
}
