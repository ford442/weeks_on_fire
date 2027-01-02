import { useState } from 'react';
import { Scissors } from 'lucide-react';

import type { ClipSpec } from '../../lib/capture/clipSpec';

interface Props {
  sourceId: string;
  durationSec: number;
  onCut: (spec: Omit<ClipSpec, 'sourceKind' | 'sourceId'>) => void;
}

/** Minimal clip cutter trigger. Full waveform range picker is next. */
export default function ClipCutterButton({ sourceId, durationSec, onCut }: Props) {
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(Math.min(15, durationSec));

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2 py-1 text-xs text-zinc-300 hover:bg-zinc-800"
      >
        <Scissors className="h-3 w-3" />
        Cut a clip
      </button>
    );
  }

  return (
    <div className="space-y-2 rounded border border-zinc-700 bg-zinc-900 p-2 text-xs">
      <div className="flex justify-between">
        <span>Clip range</span>
        <button type="button" onClick={() => setOpen(false)} className="text-zinc-400">
          close
        </button>
      </div>
      <label className="block">
        Start
        <input
          type="number"
          min={0}
          max={durationSec}
          step={0.1}
          value={start}
          onChange={(e) => setStart(Number(e.target.value))}
          className="ml-2 w-20 bg-black"
        />
      </label>
      <label className="block">
        End
        <input
          type="number"
          min={0}
          max={durationSec}
          step={0.1}
          value={end}
          onChange={(e) => setEnd(Number(e.target.value))}
          className="ml-2 w-20 bg-black"
        />
      </label>
      <button
        type="button"
        onClick={() => {
          onCut({ startSec: start, endSec: end, aspect: '9:16', captions: true, endCard: true });
          setOpen(false);
        }}
        className="rounded bg-orange-600 px-2 py-1 text-white"
      >
        Record clip
      </button>
    </div>
  );
}
