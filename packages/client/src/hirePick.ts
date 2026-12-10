import { needsChoice, needsNeighbor, type AdventurerDef, type PlaceAction } from '@night-bazaar/engine';

export type Picked = Pick<PlaceAction, 'adventurerId' | 'type' | 'neighbor' | 'choice'>;

/** A fresh hire pick: the neighbor after you and the first OR side are preselected, so a spot click is always a legal hire. */
export const startHire = (def: AdventurerDef): Picked => ({
  adventurerId: def.id,
  type: 'hire',
  ...(needsNeighbor(def) && { neighbor: 'after' as const }),
  ...(needsChoice(def) && { choice: 0 as const }),
});
