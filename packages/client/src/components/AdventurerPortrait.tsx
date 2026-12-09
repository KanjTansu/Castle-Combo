import type { AdventurerDef } from '@night-bazaar/engine';
import { ALCHEMISTS } from './portraits/alchemists.tsx';
import { ENCHANTERS } from './portraits/enchanters.tsx';
import { HUNTERS } from './portraits/hunters.tsx';
import { MERCENARIES } from './portraits/mercenaries.tsx';
import { SEERS } from './portraits/seers.tsx';
import { SMITHS } from './portraits/smiths.tsx';
import { PortraitFrame, SuitPortrait, type Draw } from './SuitPortrait.tsx';

// One portrait per adventurer id, drawn one Suit at a time in ./portraits.
const PORTRAITS: Record<string, Draw> = { ...ALCHEMISTS, ...ENCHANTERS, ...HUNTERS, ...MERCENARIES, ...SEERS, ...SMITHS };

export const hasPortrait = (id: string) => id in PORTRAITS;

/** An adventurer's own portrait, or the portrait of its first Suit while it has none. */
export function AdventurerPortrait({ def }: { def: Pick<AdventurerDef, 'id' | 'market' | 'suits'> }) {
  const draw = PORTRAITS[def.id];
  return draw ? <PortraitFrame draw={draw} market={def.market} /> : <SuitPortrait suit={def.suits?.[0]} market={def.market} />;
}
