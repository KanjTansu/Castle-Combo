import type { AdventurerDef } from '../index.ts';

// Sample suits and abilities, one per ability family, laid over the first placeholders of each market.
const samples: Record<string, Partial<AdventurerDef>> = {
  'moonlit-01': { suits: ['seers'], ability: [{ to: 'self', silver: 1, per: { suit: 'seers' } }] },
  'moonlit-02': { suits: ['alchemists'], ability: [{ to: 'self', charms: 1 }, { to: 'opponents', silver: 1 }] },
  'moonlit-03': { suits: ['enchanters'], discount: { market: 'moonlit', amount: 1 } },
  'daylight-01': { suits: ['hunters'], ability: [{ to: 'self', silver: 1 }, { to: 'neighbor', silver: 2 }] },
  'daylight-02': { suits: ['smiths'], ability: [{ to: 'self', charms: 1, per: { bottled: true } }] },
  'daylight-03': { suits: ['mercenaries'], ability: [{ to: 'self', silver: 1, per: { market: 'daylight' } }] },
};

// shortcut: 24 placeholder adventurers per market, only the samples above have suits or abilities; ticket 13 replaces them with the 78-card set
const placeholders = (market: AdventurerDef['market'], costs: number[]): AdventurerDef[] =>
  costs.map((cost, i) => {
    const id = `${market}-${String(i + 1).padStart(2, '0')}`;
    return { id, market, cost, ...samples[id] };
  });

export const ADVENTURERS: AdventurerDef[] = [
  ...placeholders('moonlit', [2, 3, 3, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 3, 4, 5, 6, 4, 5, 6, 7]),
  ...placeholders('daylight', [0, 0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 1, 2, 3, 4, 2, 3, 3, 4]),
];
