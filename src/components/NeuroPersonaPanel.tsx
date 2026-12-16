import { useMemo } from 'react';
import { Brain, Download, FileJson } from 'lucide-react';

import {
  BRAIN_VIZ_PRESETS,
  brainVizProfile,
  exportPersona,
  maxProjection,
  personaField,
} from '../neuroPersona/field';
import { PERSONA_FIELD_DIM, PERSONA_MODULATORS, PERSONA_REGIONS } from '../neuroPersona/schema';

import type { NeuroPersona } from '../neuroPersona/schema';

const REPO_BASE = 'https://github.com/ford442/weeks_on_fire';
const LEVELS = 12;

const VIEWS = [
  { axis: 'y', label: 'Top' },
  { axis: 'x', label: 'Side' },
  { axis: 'z', label: 'Front' },
] as const;

/**
 * A maximum-intensity projection of the seed field, drawn as one SVG path per brightness level
 * (≤ 12 nodes, not dim² rects). Static, so it needs no canvas stage.
 */
function FieldProjection({
  projection,
  dim,
  color,
  label,
}: {
  projection: Float32Array;
  dim: number;
  color: string;
  label: string;
}) {
  const paths = useMemo(() => {
    const buckets: string[][] = Array.from({ length: LEVELS }, () => []);
    projection.forEach((value, k) => {
      if (value <= 0) return;
      buckets[Math.min(LEVELS - 1, Math.floor(value * LEVELS))]?.push(
        `M${k % dim} ${Math.floor(k / dim)}h1v1h-1z`,
      );
    });
    return buckets.map((cells, level) => ({ level, d: cells.join('') })).filter((b) => b.d);
  }, [projection, dim]);

  return (
    <figure className="space-y-1">
      <svg
        viewBox={`0 0 ${dim} ${dim}`}
        role="img"
        aria-label={`${label} projection of the ${dim}³ seed field`}
        className="aspect-square w-full rounded border border-zinc-800 bg-black"
        shapeRendering="crispEdges"
      >
        {paths.map(({ level, d }) => (
          <path key={level} d={d} fill={color} fillOpacity={(level + 1) / LEVELS} />
        ))}
      </svg>
      <figcaption className="text-center text-xs text-zinc-500">{label}</figcaption>
    </figure>
  );
}

function Bar({
  label,
  value,
  min = 0,
  color,
}: {
  label: string;
  value: number;
  min?: 0 | -1;
  color: string;
}) {
  const diverging = min === -1;
  const width = diverging ? Math.abs(value) * 50 : value * 100;
  const left = diverging ? (value < 0 ? 50 - width : 50) : 0;

  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)_2.75rem] items-center gap-2 text-xs">
      <span className="capitalize text-zinc-400">{label}</span>
      <span className="relative h-2 overflow-hidden rounded-full bg-zinc-800" aria-hidden="true">
        {diverging ? <span className="absolute inset-y-0 left-1/2 w-px bg-zinc-600" /> : null}
        <span
          className="absolute inset-y-0 rounded-full"
          style={{ left: `${left}%`, width: `${width}%`, backgroundColor: color }}
        />
      </span>
      <span className="text-right tabular-nums text-zinc-300">
        {value > 0 && diverging ? '+' : ''}
        {value.toFixed(2)}
      </span>
    </div>
  );
}

function downloadJson(data: unknown, filename: string) {
  const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/** The character's neuro-persona/1 descriptor (docs/personality-tensors.md). */
export default function NeuroPersonaPanel({ persona }: { persona: NeuroPersona }) {
  const profile = useMemo(() => brainVizProfile(persona), [persona]);
  const projections = useMemo(() => {
    const field = personaField(persona, PERSONA_FIELD_DIM);
    return VIEWS.map((view) => ({
      ...view,
      projection: maxProjection(field, PERSONA_FIELD_DIM, view.axis),
    }));
  }, [persona]);
  const { voice, visual, avoid } = persona.promptFragments;

  return (
    <section aria-labelledby="neuro-persona-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p
          id="neuro-persona-heading"
          className="flex items-center gap-1.5 text-sm font-semibold text-zinc-400"
        >
          <Brain size={14} aria-hidden="true" />
          Neural descriptor
        </p>
        <span className="rounded border border-zinc-800 px-1.5 py-0.5 font-mono text-[11px] text-zinc-400">
          {persona.schema}
        </span>
      </div>

      <p className="text-sm leading-6 text-zinc-300">{persona.summary}</p>

      <div className="grid grid-cols-3 gap-2">
        {projections.map(({ axis, label, projection }) => (
          <FieldProjection
            key={axis}
            projection={projection}
            dim={PERSONA_FIELD_DIM}
            color={profile.color}
            label={label}
          />
        ))}
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-zinc-500">Neuromodulators</p>
        {PERSONA_MODULATORS.map((m) => (
          <Bar
            key={m}
            label={m === 'gaba' ? 'GABA' : m}
            value={persona.neuromodulators[m]}
            color={BRAIN_VIZ_PRESETS[m].color}
          />
        ))}
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-zinc-500">Regional bias</p>
        {PERSONA_REGIONS.map((region) => (
          <Bar
            key={region}
            label={region}
            value={persona.regions[region]}
            min={-1}
            color={profile.color}
          />
        ))}
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-zinc-500">Dynamics</p>
        <Bar label="volatility" value={persona.dynamics.volatility} color="#fb923c" />
        <Bar label="recovery" value={persona.dynamics.recovery} color="#38bdf8" />
      </div>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-1 rounded-md border border-zinc-800 bg-zinc-900 p-3 font-mono text-[11px] text-zinc-400">
        <dt>diffusionRate</dt>
        <dd className="text-right text-zinc-300">{profile.diffusionRate}</dd>
        <dt>decayRate</dt>
        <dd className="text-right text-zinc-300">{profile.decayRate}</dd>
        <dt>pulseSaturation</dt>
        <dd className="text-right text-zinc-300">{profile.pulseSaturation}</dd>
        <dt>trailLength</dt>
        <dd className="text-right text-zinc-300">{profile.trailLength}</dd>
        <dt>seed</dt>
        <dd className="text-right text-zinc-300">{persona.seed}</dd>
      </dl>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-zinc-500">Prompt fragments</p>
        <ul className="list-disc space-y-1 pl-4 text-sm leading-6 text-zinc-300">
          {voice.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        {visual?.length ? (
          <ul className="space-y-1 text-sm leading-6 text-zinc-400">
            {visual.map((line) => (
              <li key={line}>
                <span className="text-zinc-500">Visual · </span>
                {line}
              </li>
            ))}
          </ul>
        ) : null}
        {avoid?.length ? (
          <div className="flex flex-wrap gap-1.5">
            <span className="text-xs text-zinc-500">Never:</span>
            {avoid.map((word) => (
              <span
                key={word}
                className="rounded border border-rose-500/30 bg-rose-500/5 px-1.5 py-0.5 text-xs text-rose-200"
              >
                {word}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
        <button
          type="button"
          onClick={() =>
            downloadJson(exportPersona(persona, { withVolume: true }), `${persona.id}.persona.json`)
          }
          className="inline-flex items-center gap-1.5 text-zinc-300 transition hover:text-orange-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
        >
          <Download size={13} aria-hidden="true" />
          Download tensor
        </button>
        <a
          href={`${import.meta.env.BASE_URL}personalities/${persona.id}.json`}
          className="inline-flex items-center gap-1.5 text-zinc-300 transition hover:text-orange-300"
        >
          <FileJson size={13} aria-hidden="true" />
          JSON
        </a>
        <a
          href={`${REPO_BASE}/blob/main/docs/personality-tensors.md`}
          target="_blank"
          rel="noreferrer"
          className="text-zinc-400 transition hover:text-orange-300"
        >
          About the schema
        </a>
      </div>
    </section>
  );
}
