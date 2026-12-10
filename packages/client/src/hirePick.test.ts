import { describe, expect, it } from 'vitest';
import { ADVENTURERS, createGame, legalActions } from '@night-bazaar/engine';
import { startHire } from './hirePick.ts';

describe('startHire', () => {
  it('preselects a neighbor and an OR side only for the adventurers that need them', () => {
    const pick = (id: string) => startHire(ADVENTURERS.find((a) => a.id === id)!);
    expect(pick('moonlit-01')).toEqual({ adventurerId: 'moonlit-01', type: 'hire' });
    expect(pick('daylight-01')).toEqual({ adventurerId: 'daylight-01', type: 'hire', neighbor: 'after' });
    expect(pick('daylight-31')).toEqual({ adventurerId: 'daylight-31', type: 'hire', neighbor: 'after' });
    expect(pick('moonlit-23')).toEqual({ adventurerId: 'moonlit-23', type: 'hire', neighbor: 'after', choice: 0 });
  });

  it('makes a legal hire for every adventurer once a spot is added, also after the other neighbor or OR side is picked', () => {
    for (const def of ADVENTURERS) {
      // one adventurer per market at no cost, so it is face up and affordable whichever market is open
      const state = createGame({ seatCount: 3, adventurers: [{ ...def, cost: 0, market: 'daylight' }, { id: 'other', market: 'moonlit', cost: 0 }] }, 1);
      const legal = legalActions(state, state.activeSeat);
      const pick = startHire(def);
      expect(legal, def.id).toContainEqual({ ...pick, row: 1, col: 1 });
      if (pick.neighbor) expect(legal, def.id).toContainEqual({ ...pick, neighbor: 'before', row: 1, col: 1 });
      if (pick.choice !== undefined) expect(legal, def.id).toContainEqual({ ...pick, choice: 1, row: 1, col: 1 });
    }
  });
});
