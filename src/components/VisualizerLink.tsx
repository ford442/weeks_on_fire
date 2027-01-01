import { MonitorPlay } from 'lucide-react';

import { useMediaCoordinator } from '../contexts/MediaSessionContext';
import { visualizerUrl } from '../lib/visualizer';

interface VisualizerLinkProps {
  /** Starts on this song; without one the kiosk picks. Only a song with an `audioFile` is known there. */
  song?: { id: string; title: string };
  /** Icon only, for a list row. */
  compact?: boolean;
}

/** Opens the Project M kiosk in a new tab and pauses whatever plays here, so two songs never overlap. */
export default function VisualizerLink({ song, compact = false }: VisualizerLinkProps) {
  const coordinator = useMediaCoordinator();
  const label = song
    ? `Watch with visuals: ${song.title} (new tab)`
    : 'Watch a random song with visuals (new tab)';

  return (
    <a
      href={visualizerUrl(song?.id)}
      target="_blank"
      rel="noopener"
      onClick={() => coordinator.pauseActive()}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md text-xs font-semibold text-orange-200 transition hover:text-orange-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-orange-300 ${
        compact
          ? 'h-10 w-10 hover:bg-orange-500/20'
          : 'border border-orange-500/40 bg-orange-500/10 px-3 py-1.5 hover:border-orange-400 hover:bg-orange-500/20'
      }`}
    >
      <MonitorPlay size={compact ? 16 : 14} aria-hidden="true" />
      {!compact && (song ? 'Watch with visuals' : 'Watch a random song with visuals')}
    </a>
  );
}
