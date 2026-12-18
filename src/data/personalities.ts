import { personalities } from './generated/personalities';

import type { NeuroPersona } from '../neuroPersona/schema';

export type { NeuroPersona } from '../neuroPersona/schema';
export { personalities };

const byCharacterId = new Map(personalities.map((p) => [p.source.characterId, p]));

/** The neural descriptor for a character, if one is authored in `content/personalities/`. */
export function personaForCharacter(characterId: string): NeuroPersona | undefined {
  return byCharacterId.get(characterId);
}
