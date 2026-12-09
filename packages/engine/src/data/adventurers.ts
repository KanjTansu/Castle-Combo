import type { AdventurerDef } from '../index.ts';

// shortcut: 24 placeholder adventurers per market with no suits or abilities, ticket 13 replaces them with the 78-card set
const placeholders = (market: AdventurerDef['market'], costs: number[]): AdventurerDef[] =>
  costs.map((cost, i) => ({ id: `${market}-${String(i + 1).padStart(2, '0')}`, market, cost }));

export const ADVENTURERS: AdventurerDef[] = [
  ...placeholders('moonlit', [2, 3, 3, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 3, 4, 5, 6, 4, 5, 6, 7]),
  ...placeholders('daylight', [0, 0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 1, 2, 3, 4, 2, 3, 3, 4]),
];
