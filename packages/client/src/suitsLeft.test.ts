import { describe, expect, it } from 'vitest';
import { ADVENTURERS, applyAction, createGame, legalActions, type Suit } from '@night-bazaar/engine';
import { suitsLeft } from './suitsLeft.ts';

describe('suitsLeft', () => {
  it('matches the real deck, face-up cards and discard pile through a played game', () => {
    let game = createGame({ seatCount: 3, adventurers: ADVENTURERS }, 7);
    const count = (ids: string[], suit: Suit) => ids.filter((id) => ADVENTURERS.find((a) => a.id === id)!.suits?.includes(suit)).length;
    let discarded = 0;
    for (let turn = 0; turn < 12; turn++) {
      for (const market of ['moonlit', 'daylight'] as const) {
        const m = game.markets[market];
        discarded += m.discard.length;
        const rows = suitsLeft(ADVENTURERS, market, m, game.seats);
        expect(rows.length).toBeGreaterThan(0);
        for (const row of rows) {
          expect(row).toEqual({ suit: row.suit, deck: count(m.deck, row.suit), faceUp: count(m.faceUp, row.suit), discard: count(m.discard, row.suit) });
        }
      }
      // prefer refreshing the market so the discard pile fills too
      const actions = legalActions(game, game.activeSeat);
      const result = applyAction(game, game.activeSeat, actions.find((a) => a.type === 'refreshMarket') ?? actions[0]);
      if (!result.ok) throw new Error(result.error);
      game = result.state;
    }
    expect(discarded).toBeGreaterThan(0);
  });
});
