import { ADVENTURERS, type AdventurerDef } from '@night-bazaar/engine';

export const adventurerById: Record<string, AdventurerDef> = Object.fromEntries(ADVENTURERS.map((a) => [a.id, a]));
