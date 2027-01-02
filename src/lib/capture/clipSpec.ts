import { z } from 'zod';

export const ASPECTS = ['9:16', '1:1', '16:9'] as const;
export type Aspect = (typeof ASPECTS)[number];

export const SOURCE_KINDS = ['cutaway', 'sequence', 'song'] as const;
export type SourceKind = (typeof SOURCE_KINDS)[number];

export const ClipSpecSchema = z.object({
  sourceKind: z.enum(SOURCE_KINDS),
  sourceId: z.string().min(1),
  startSec: z.number().min(0),
  endSec: z.number().positive(),
  aspect: z.enum(ASPECTS).default('9:16'),
  captions: z.boolean().default(true),
  endCard: z.boolean().default(true),
}).refine((s) => s.endSec - s.startSec >= 6 && s.endSec - s.startSec <= 30, {
  message: 'Clip length must be 6–30 seconds',
});

export type ClipSpec = z.infer<typeof ClipSpecSchema>;

/** Output pixel size for a given aspect at social quality. */
export function sizeForAspect(aspect: Aspect): { width: number; height: number } {
  switch (aspect) {
    case '9:16': return { width: 1080, height: 1920 };
    case '1:1': return { width: 1080, height: 1080 };
    case '16:9': return { width: 1920, height: 1080 };
  }
}

/** Serialize for query string (?clip=base64url(json)). */
export function encodeClipSpec(spec: ClipSpec): string {
  return btoa(JSON.stringify(spec)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeClipSpec(encoded: string): ClipSpec | null {
  try {
    const json = atob(encoded.replace(/-/g, '+').replace(/_/g, '/'));
    return ClipSpecSchema.parse(JSON.parse(json));
  } catch {
    return null;
  }
}
