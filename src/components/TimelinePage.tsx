import { useRef, useState, type ChangeEvent } from 'react';
import { Download, RefreshCw, Upload } from 'lucide-react';

import { useEditMode } from '../hooks/useEditMode';
import { useEpisodeProduction } from '../hooks/useEpisodeProduction';
import { useUrlParam } from '../hooks/useUrlState';
import { pluralize } from '../lib/plural';
import {
  AVAILABLE_EPISODES,
  clipStackerToProduction,
  countSessionMedia,
  createEmptyScene,
  exportToClipStacker,
  isClipStackerPayload,
  withoutSessionMedia,
} from '../data/production';

import SceneTimeline from './SceneTimeline';
import SceneEditorModal from './SceneEditorModal';
import TimelineNotices from './TimelineNotices';

import type { ProductionScene } from '../data/production';

function downloadJson(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export default function TimelinePage() {
  const editMode = useEditMode();
  const [editingScene, setEditingScene] = useState<ProductionScene | null>(null);
  const [isNewScene, setIsNewScene] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const clipStackerInputRef = useRef<HTMLInputElement>(null);

  // The episode is in the URL (`?episode=04`), so a link or a reload lands on the same one.
  const [episodeId, switchEpisode] = useUrlParam(
    'episode',
    AVAILABLE_EPISODES[0] ?? '01',
    AVAILABLE_EPISODES,
  );
  const {
    availableEpisodes,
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
  } = useEpisodeProduction(episodeId);
  // Exporting a copy built on an older scenes.json would write over newer committed work.
  const exportBlocked = baseStatus !== 'current';

  const handleEditScene = (scene: ProductionScene) => {
    setIsNewScene(false);
    setEditingScene(scene);
  };

  const handleAddScene = () => {
    if (!production) return;
    const nextOrder = Math.max(0, ...production.scenes.map((scene) => scene.order)) + 1;
    const newScene = createEmptyScene(nextOrder);
    setIsNewScene(true);
    setEditingScene(newScene);
  };

  const handleSaveScene = (updated: ProductionScene) => {
    setProduction((prev) => {
      const exists = prev.scenes.some((scene) => scene.id === updated.id);

      const newScenes = exists
        ? prev.scenes.map((scene) => (scene.id === updated.id ? updated : scene))
        : [...prev.scenes, updated].sort((a, b) => a.order - b.order);

      return {
        ...prev,
        scenes: newScenes,
        lastUpdated: new Date().toISOString(),
      };
    });
    setEditingScene(null);
    setIsNewScene(false);
  };

  const handleCloseEditor = () => {
    setEditingScene(null);
    setIsNewScene(false);
  };

  /** Takes from this tab are left out of every export; say so rather than drop them silently. */
  const noteSessionTakes = () => {
    if (!production) return;
    const takes = countSessionMedia(production);
    setImportMessage(
      takes > 0
        ? `Exported without ${pluralize(takes, 'session take')}: a take recorded in this tab is not a link anyone else can open. Download it, host it, and paste the hosted URL into the scene.`
        : null,
    );
  };

  const handleExportJSON = () => {
    if (!production || exportBlocked) return;
    downloadJson(withoutSessionMedia(production), `episode-${production.episode}-scenes.json`);
    noteSessionTakes();
  };

  const handleExportToClipStacker = () => {
    if (!production || exportBlocked) return;
    downloadJson(exportToClipStacker(production), `clip-stacker-${production.episode}.json`);
    noteSessionTakes();
  };

  const handleImportClipStacker = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !production) return;

    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isClipStackerPayload(parsed)) {
        setImportMessage(
          'Invalid clip_stacker file: expected version weeks_on_fire_v1 with clips[].',
        );
        return;
      }

      const imported = clipStackerToProduction(parsed, episodeId, committed ?? production);
      setProduction(imported);
      setImportMessage(`Imported ${pluralize(imported.scenes.length, 'clip')} from clip_stacker.`);
    } catch {
      setImportMessage('Could not parse clip_stacker JSON file.');
    }
  };

  return (
    <>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-sm text-zinc-400">
              {editMode ? (
                <>
                  Track scene creation, prompt evolution, media links, and status changes. Local
                  edits auto-save in the browser — use <strong>Export JSON</strong> to save back
                  into <code>episodes/episode-{episodeId}/scenes.json</code> and commit.
                </>
              ) : (
                'Follow how each scene of the episode came together, from first draft to final cut.'
              )}
            </p>
          </div>
          {editMode && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={resetToCommitted}
                disabled={!production || isLoading}
                className="flex items-center gap-1.5 rounded border border-zinc-800 px-2.5 py-1 text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-200 disabled:opacity-50"
                title="Reset to committed scenes.json"
              >
                <RefreshCw size={14} /> Reset
              </button>
              <button
                type="button"
                onClick={() => clipStackerInputRef.current?.click()}
                disabled={!production || isLoading}
                className="flex items-center gap-1.5 rounded border border-zinc-800 px-2.5 py-1 text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-200 disabled:opacity-50"
                title="Import clip_stacker JSON"
              >
                <Upload size={14} /> Import clip_stacker
              </button>
              <input
                ref={clipStackerInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(event) => void handleImportClipStacker(event)}
              />
              <button
                type="button"
                onClick={handleExportToClipStacker}
                disabled={!production || isLoading || exportBlocked}
                className="flex items-center gap-1.5 rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-orange-300 transition hover:bg-zinc-900 disabled:opacity-50"
                title={
                  exportBlocked
                    ? 'Choose what to do with the changed scenes.json first'
                    : 'Export starter data for clip_stacker'
                }
              >
                <Download size={14} /> Export to clip_stacker
              </button>
            </div>
          )}
        </div>

        {editMode && importMessage && (
          <p className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300">
            {importMessage}
          </p>
        )}

        {editMode && (
          <TimelineNotices
            baseStatus={baseStatus}
            production={production}
            committed={committed}
            saveError={saveError}
            onKeepLocal={keepLocalCopy}
            onTakeCommitted={resetToCommitted}
          />
        )}

        <SceneTimeline
          production={production}
          episodeId={episodeId}
          availableEpisodes={availableEpisodes}
          onEpisodeChange={switchEpisode}
          syncStatus={syncStatus}
          isLoading={isLoading}
          loadError={loadError}
          onRetry={retryLoad}
          exportDisabled={exportBlocked}
          onEditScene={handleEditScene}
          onAddScene={handleAddScene}
          onExport={handleExportJSON}
          editMode={editMode}
        />
      </div>

      <SceneEditorModal
        scene={editingScene}
        isNew={isNewScene}
        onClose={handleCloseEditor}
        onSave={handleSaveScene}
      />
    </>
  );
}
