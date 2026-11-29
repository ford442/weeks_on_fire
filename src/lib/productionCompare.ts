import { EpisodeProductionSchema } from '../schemas/production';

import type { EpisodeProduction, ProductionScene } from '../schemas/production';

/**
 * Comparing productions by value. The committed `scenes.json` and a copy that went through Zod
 * (the stored one) can hold the same data with keys in a different order (episode 04 has
 * `cutawayId` before `status` on its third scene), so `JSON.stringify` equality reports edits that
 * are not there.
 */

/** JSON with object keys sorted and `undefined` dropped, so equal data gives equal text. */
export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortKeys(value));
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value === null || typeof value !== 'object') return value;
  const source = value as Record<string, unknown>;
  const sorted: Record<string, unknown> = {};
  for (const key of Object.keys(source).sort()) {
    const entry = source[key];
    if (entry !== undefined) sorted[key] = sortKeys(entry);
  }
  return sorted;
}

/** The production as the app reads it back (Zod's shape and defaults); unchanged if it is not valid. */
function normalize(production: EpisodeProduction): unknown {
  const parsed = EpisodeProductionSchema.safeParse(production);
  return parsed.success ? parsed.data : production;
}

export function productionsEqual(a: EpisodeProduction, b: EpisodeProduction): boolean {
  return canonicalJson(normalize(a)) === canonicalJson(normalize(b));
}

/** cyrb53: a fast 53-bit string hash. It tells two versions apart; it is not a security hash. */
function cyrb53(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

/**
 * A stable fingerprint of a production: the same data in any key order gives the same hash. Stored
 * beside a local copy as the committed version it was edited against.
 */
export function hashProduction(production: EpisodeProduction): string {
  return cyrb53(canonicalJson(normalize(production)));
}

export interface SceneChange {
  id: string;
  title: string;
  /** Scene fields whose value differs, in a stable order. */
  fields: string[];
}

export interface ProductionDiff {
  /** Scenes in this browser's copy that the committed file does not have. */
  onlyLocal: Pick<ProductionScene, 'id' | 'title'>[];
  /** Scenes in the committed file that this browser's copy does not have. */
  onlyCommitted: Pick<ProductionScene, 'id' | 'title'>[];
  changed: SceneChange[];
  /** Episode-level fields that differ (`title`, `lastUpdated`, `episodeHistory`). */
  episodeFields: string[];
}

/** What differs between a local copy and the committed one. Both are read through Zod first. */
export function diffProductions(
  local: EpisodeProduction,
  committed: EpisodeProduction,
): ProductionDiff {
  const a = normalize(local) as EpisodeProduction;
  const b = normalize(committed) as EpisodeProduction;
  const committedById = new Map(b.scenes.map((scene) => [scene.id, scene]));
  const localIds = new Set(a.scenes.map((scene) => scene.id));

  const onlyLocal: ProductionDiff['onlyLocal'] = [];
  const changed: SceneChange[] = [];
  for (const scene of a.scenes) {
    const other = committedById.get(scene.id);
    if (!other) {
      onlyLocal.push({ id: scene.id, title: scene.title });
      continue;
    }
    const left = scene as unknown as Record<string, unknown>;
    const right = other as unknown as Record<string, unknown>;
    const fields = [...new Set([...Object.keys(left), ...Object.keys(right)])]
      .filter((key) => canonicalJson(left[key]) !== canonicalJson(right[key]))
      .sort();
    if (fields.length) changed.push({ id: scene.id, title: scene.title, fields });
  }
  const onlyCommitted = b.scenes
    .filter((scene) => !localIds.has(scene.id))
    .map((scene) => ({ id: scene.id, title: scene.title }));

  const episodeFields = (['title', 'lastUpdated', 'episodeHistory'] as const).filter(
    (key) => canonicalJson(a[key]) !== canonicalJson(b[key]),
  );
  return { onlyLocal, onlyCommitted, changed, episodeFields };
}

export function isEmptyDiff(diff: ProductionDiff): boolean {
  return (
    !diff.onlyLocal.length &&
    !diff.onlyCommitted.length &&
    !diff.changed.length &&
    !diff.episodeFields.length
  );
}
