import { useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';

import { diffProductions, isEmptyDiff } from '../lib/productionCompare';

import type { BaseStatus } from '../hooks/useEpisodeProduction';
import type { EpisodeProduction } from '../data/production';

interface TimelineNoticesProps {
  baseStatus: BaseStatus;
  production: EpisodeProduction | null;
  committed: EpisodeProduction | null;
  /** The text of a storage refusal, if the last save failed. */
  saveError: string | null;
  onKeepLocal: () => void;
  onTakeCommitted: () => void;
}

const buttonClass =
  'rounded border border-amber-700/70 px-2.5 py-1 text-xs font-semibold text-amber-100 transition hover:bg-amber-900/40 focus:outline-none focus:ring-2 focus:ring-amber-300';

/**
 * Edit-mode warnings about where the browser's copy stands: built on an older committed file (so
 * exporting it would undo newer work), or not stored at all.
 */
export default function TimelineNotices({
  baseStatus,
  production,
  committed,
  saveError,
  onKeepLocal,
  onTakeCommitted,
}: TimelineNoticesProps) {
  const [comparing, setComparing] = useState(false);
  const diff = useMemo(
    () => (comparing && production && committed ? diffProductions(production, committed) : null),
    [comparing, production, committed],
  );

  return (
    <>
      {baseStatus !== 'current' && (
        <section
          aria-label="Committed file changed"
          className="space-y-3 rounded-md border border-amber-800/60 bg-amber-950/30 px-3 py-3 text-sm text-amber-100"
        >
          <p className="flex items-start gap-2">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              {baseStatus === 'changed' ? (
                <>
                  <strong>scenes.json changed since you started editing.</strong> The copy in this
                  browser was built on the older file, so exporting it would write over the newer
                  committed work.
                </>
              ) : (
                <>
                  <strong>This browser's copy may be out of date.</strong> It was saved before the
                  Timeline recorded which committed file it started from, so there is no telling
                  whether scenes.json has moved on. Exporting it could write over newer committed
                  work.
                </>
              )}{' '}
              Exports are off until you choose.
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onKeepLocal} className={buttonClass}>
              Keep my edits
            </button>
            <button type="button" onClick={onTakeCommitted} className={buttonClass}>
              Take the committed file
            </button>
            <button
              type="button"
              aria-expanded={comparing}
              onClick={() => setComparing((open) => !open)}
              className={buttonClass}
            >
              {comparing ? 'Hide comparison' : 'Compare'}
            </button>
          </div>
          {diff && <DiffList diff={diff} />}
        </section>
      )}

      {saveError && (
        <p
          role="alert"
          className="rounded-md border border-red-900/60 bg-red-950/30 px-3 py-2 text-sm text-red-200"
        >
          {saveError}
        </p>
      )}
    </>
  );
}

function DiffList({ diff }: { diff: ReturnType<typeof diffProductions> }) {
  if (isEmptyDiff(diff)) return <p className="text-xs">The two copies hold the same data.</p>;
  return (
    <ul aria-label="Differences" className="space-y-1 text-xs text-amber-50/90">
      {diff.episodeFields.length > 0 && (
        <li>Episode fields that differ: {diff.episodeFields.join(', ')}</li>
      )}
      {diff.onlyLocal.map((scene) => (
        <li key={`local-${scene.id}`}>
          Only in your copy: {scene.title} <code>{scene.id}</code>
        </li>
      ))}
      {diff.onlyCommitted.map((scene) => (
        <li key={`committed-${scene.id}`}>
          Only in the committed file: {scene.title} <code>{scene.id}</code>
        </li>
      ))}
      {diff.changed.map((scene) => (
        <li key={`changed-${scene.id}`}>
          Differs: {scene.title} <code>{scene.id}</code> ({scene.fields.join(', ')})
        </li>
      ))}
    </ul>
  );
}
