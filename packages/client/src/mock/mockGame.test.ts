import { describe, expect, it } from 'vitest';
import { createGame, legalActions, needsChoice, needsNeighbor, type GameState } from '@night-bazaar/engine';
import { sampleCatalog } from '../preview/sampleCatalog.ts';
import { botStep, pickBotAction } from './mockGame.ts';

function playBots(seatCount: number, seed: number) {
  let game: GameState = createGame({ seatCount, adventurers: sampleCatalog }, seed);
  let rng = seed ^ 0x9e3779b9;
  let steps = 0;
  while (game.phase === 'playing') {
    expect(steps++).toBeLessThan(500);
    const next = botStep(game, rng);
    expect(next).not.toBeNull();
    ({ game, rng } = next!);
  }
  return game;
}

describe('bot', () => {
  it('only ever picks actions that legalActions contains, with a neighbor and an OR side when the ability needs one', () => {
    let game = createGame({ seatCount: 3, adventurers: sampleCatalog }, 21);
    let rng = 5;
    while (game.phase === 'playing') {
      const legal = legalActions(game, game.activeSeat);
      const [picked] = pickBotAction(legal, rng);
      expect(legal).toContainEqual(picked);
      const def = sampleCatalog.find((a) => 'adventurerId' in picked && a.id === picked.adventurerId);
      if (picked.type === 'hire' && def && needsNeighbor(def)) expect(picked.neighbor).toMatch(/before|after/);
      if (picked.type === 'hire' && def && needsChoice(def)) expect([0, 1]).toContain(picked.choice);
      ({ game, rng } = botStep(game, rng)!);
    }
  });

  it('is deterministic for a fixed seed and differs for another', () => {
    expect(playBots(4, 77)).toEqual(playBots(4, 77));
    expect(playBots(4, 77).seats).not.toEqual(playBots(4, 78).seats);
  });

  for (const seats of [2, 5])
    it(`plays ${seats}-Seat games with the sample catalog to the end without getting stuck`, () => {
      for (const seed of [1, 2, 3, 12345]) {
        const end = playBots(seats, seed);
        expect(end.phase).toBe('ended');
        expect(end.seats).toHaveLength(seats);
        for (const s of end.seats) expect(s.guild).toHaveLength(9);
      }
    });

  it('returns null when the active Seat has nothing to do', () => {
    const game = createGame({ seatCount: 2, adventurers: sampleCatalog }, 1);
    expect(botStep({ ...game, phase: 'ended' }, 1)).toBeNull();
  });
});
