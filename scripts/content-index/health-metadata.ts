import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { z } from 'zod';

const DateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD')
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, 'Expected a real calendar date');
export const PromptHashSchema = z.string().regex(/^[a-f0-9]{64}$/, 'Expected lowercase SHA-256');

const StatusDatesSchema = z.object({
  songs: z.record(z.string(), DateSchema).default({}),
  cutaways: z.record(z.string(), DateSchema).default({}),
  gallery: z.record(z.string(), DateSchema).default({}),
  sceneBoards: z.record(z.string(), DateSchema).default({}),
  cartoons: z.record(z.string(), DateSchema).default({}),
  /** Keys are `<episode-id>/<timeline-scene-id>`. */
  timelineScenes: z.record(z.string(), DateSchema).default({}),
});

export const CatalogHealthMetadataSchema = z.object({
  statusChangedAt: StatusDatesSchema.default(() => ({
    songs: {},
    cutaways: {},
    gallery: {},
    sceneBoards: {},
    cartoons: {},
    timelineScenes: {},
  })),
  /** cutaway id → parsed segment id → SHA-256 of that segment's prompt fields and id. */
  promptBaselines: z.record(z.string(), z.record(z.string(), PromptHashSchema)).default({}),
});

export type CatalogHealthMetadata = z.infer<typeof CatalogHealthMetadataSchema>;

export function loadCatalogHealthMetadata(repoRoot: string): CatalogHealthMetadata {
  const path = join(repoRoot, 'content/catalog-health-metadata.json');
  try {
    return CatalogHealthMetadataSchema.parse(JSON.parse(readFileSync(path, 'utf8')) as unknown);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return CatalogHealthMetadataSchema.parse({});
    }
    throw new Error(`Invalid content/catalog-health-metadata.json: ${String(error)}`, {
      cause: error,
    });
  }
}
