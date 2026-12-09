import type { AdventurerDef } from '@night-bazaar/engine';

// Lookup by id for one catalog: the engine's ADVENTURERS in a real game, the sample catalog on the dev pages.
export const indexById = (adventurers: AdventurerDef[]): Record<string, AdventurerDef> => Object.fromEntries(adventurers.map((a) => [a.id, a]));
