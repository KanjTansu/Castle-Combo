import { legalActions, type Placement } from '@night-bazaar/engine';
import { describe, expect, it } from 'vitest';
import type { CardInfo } from '../cardInfo.ts';
import type { Suit } from '../suits.ts';
import {
  botStep,
  createMockGame,
  mockHire,
  mockScores,
  pickBotAction,
  previewCatalog,
  scoreSeat,
  START_CHARMS,
  START_SILVER,
  type MockCatalog,
  type MockState,
} from './mockGame.ts';

function catalogOf(table: Record<string, { suits?: Suit[]; info?: CardInfo }>): MockCatalog {
  return { suitsOf: (id) => table[id]?.suits, infoOf: (id) => table[id]?.info };
}

// first legal hire of the active Seat
function firstHire(state: MockState) {
  const seat = state.game.activeSeat;
  const action = legalActions(state.game, seat)[0];
  return { seat, action };
}

function playBots(seatCount: number, seed: number) {
  let state = createMockGame(seatCount, seed);
  let turns = 0;
  while (state.game.phase === 'playing') {
    expect(turns++).toBeLessThan(200);
    const next = botStep(state);
    expect(next).not.toBeNull();
    state = next!;
  }
  return state;
}

describe('starting resources', () => {
  it('gives every Seat 15 Silver and 2 Charms', () => {
    const s = createMockGame(3, 1);
    expect(s.silver).toEqual([START_SILVER, START_SILVER, START_SILVER]);
    expect(s.charms).toEqual([START_CHARMS, START_CHARMS, START_CHARMS]);
    expect(START_SILVER).toBe(15);
    expect(START_CHARMS).toBe(2);
  });
});

describe('hiring', () => {
  const none = catalogOf({});
  it('subtracts the cost from the hiring Seat only', () => {
    const s = createMockGame(2, 3);
    const { seat, action } = firstHire(s);
    const cost = s.game.adventurers.find((a) => a.id === action.adventurerId)!.cost;
    const res = mockHire(s, seat, action, none);
    expect(res.ok && res.state.silver[seat]).toBe(START_SILVER - cost);
    expect(res.ok && res.state.silver[1 - seat]).toBe(START_SILVER);
  });

  it('never goes below 0 Silver', () => {
    const s = { ...createMockGame(2, 3) };
    const { seat, action } = firstHire(s);
    s.silver = s.silver.map(() => 0);
    const res = mockHire(s, seat, action, none);
    expect(res.ok && res.state.silver[seat]).toBe(0);
  });

  it('rejects an illegal action', () => {
    const s = createMockGame(2, 3);
    const { seat, action } = firstHire(s);
    expect(mockHire(s, 1 - seat, action, none).ok).toBe(false);
  });
});

describe('sample abilities', () => {
  function hireWith(info: CardInfo, suitsOfCard: Suit[] = ['seers'], seats = 3) {
    const s = createMockGame(seats, 5);
    const { seat, action } = firstHire(s);
    const cat = catalogOf({ [action.adventurerId]: { suits: suitsOfCard, info } });
    const res = mockHire(s, seat, action, cat);
    if (!res.ok) throw new Error('illegal');
    const cost = s.game.adventurers.find((a) => a.id === action.adventurerId)!.cost;
    return { seat, res: res.state, cost };
  }

  it('gain: the hiring Seat gets Silver', () => {
    const { seat, res, cost } = hireWith({ ability: { kind: 'gain', resource: 'silver', amount: 3 } });
    expect(res.silver[seat]).toBe(START_SILVER - cost + 3);
  });

  it('gain: the hiring Seat gets Charms', () => {
    const { seat, res } = hireWith({ ability: { kind: 'gain', resource: 'charm', amount: 2 } });
    expect(res.charms[seat]).toBe(START_CHARMS + 2);
  });

  it('gainPerSuit: amount times Guild members with that Suit, including the new one', () => {
    const s = createMockGame(2, 5);
    const seat = s.game.activeSeat;
    const existing: Placement[] = [
      { adventurerId: 'x1', row: 0, col: 0 },
      { adventurerId: 'x2', row: 0, col: 1 },
    ];
    s.game.seats[seat].guild.push(...existing);
    const { action } = firstHire(s);
    const cat = catalogOf({
      x1: { suits: ['smiths'] },
      x2: { suits: ['hunters'] },
      [action.adventurerId]: { suits: ['smiths', 'hunters'], info: { ability: { kind: 'gainPerSuit', resource: 'charm', amount: 2, suit: 'smiths' } } },
    });
    const res = mockHire(s, seat, action, cat);
    expect(res.ok && res.state.charms[seat]).toBe(START_CHARMS + 2 * 2);
  });

  it('opponentsGain: every other Seat gets the amount', () => {
    const { seat, res } = hireWith({ ability: { kind: 'opponentsGain', resource: 'silver', amount: 2 } });
    for (let i = 0; i < 3; i++) if (i !== seat) expect(res.silver[i]).toBe(START_SILVER + 2);
    expect(res.silver[seat]).toBeLessThanOrEqual(START_SILVER);
  });

  it('ignores gainPerNeighborSuit', () => {
    const { seat, res, cost } = hireWith({ ability: { kind: 'gainPerNeighborSuit', resource: 'silver', amount: 5, suit: 'seers' } });
    expect(res.silver[seat]).toBe(START_SILVER - cost);
  });
});

describe('Moon', () => {
  it('flips to the other market after the last Seat of a Round', () => {
    let s = createMockGame(2, 9);
    const moon0 = s.game.moon;
    const a = firstHire(s);
    const r1 = mockHire(s, a.seat, a.action, previewCatalog);
    if (!r1.ok) throw new Error();
    s = r1.state;
    expect(s.game.moon).toBe(moon0);
    const b = firstHire(s);
    const r2 = mockHire(s, b.seat, b.action, previewCatalog);
    if (!r2.ok) throw new Error();
    expect(r2.state.game.moon).not.toBe(moon0);
  });

  it('flips at once when the open market is empty and the other is not', () => {
    const s = createMockGame(3, 9);
    const open = s.game.moon;
    s.game.markets[open].faceUp = s.game.markets[open].faceUp.slice(0, 1);
    s.game.markets[open].deck = [];
    const { seat, action } = firstHire(s);
    const res = mockHire(s, seat, action, previewCatalog);
    expect(res.ok && res.state.game.moon).not.toBe(open);
  });
});

describe('bot-only games', () => {
  for (const seats of [2, 5]) {
    it(`${seats} Seats reach the end with 9 adventurers each and never get stuck`, () => {
      for (const seed of [1, 2, 3, 12345]) {
        const end = playBots(seats, seed);
        expect(end.game.phase).toBe('ended');
        expect(end.game.seats).toHaveLength(seats);
        for (const s of end.game.seats) expect(s.guild).toHaveLength(9);
      }
    });
  }

  it('is deterministic for a fixed seed', () => {
    expect(playBots(4, 77)).toEqual(playBots(4, 77));
  });

  it('differs for another seed', () => {
    expect(playBots(4, 77).game.seats).not.toEqual(playBots(4, 78).game.seats);
  });

  it('only ever picks actions that legalActions contains', () => {
    let s = createMockGame(3, 21);
    while (s.game.phase === 'playing') {
      const legal = legalActions(s.game, s.game.activeSeat);
      const [picked] = pickBotAction(legal, s.botRng);
      expect(legal).toContainEqual(picked);
      s = botStep(s)!;
    }
  });
});

describe('sample scoring', () => {
  const at = (adventurerId: string, row: number, col: number): Placement => ({ adventurerId, row, col });
  const score = (guild: Placement[], cat: MockCatalog, silver = 0, charms = 0) => scoreSeat(guild, silver, charms, cat);

  it('perSuit guild: counts every card with the Suit, itself included', () => {
    const cat = catalogOf({
      a: { suits: ['seers'], info: { scoring: { kind: 'perSuit', points: 2, suit: 'seers', scope: 'guild' } } },
      b: { suits: ['seers'] },
      c: { suits: ['smiths'] },
    });
    expect(score([at('a', 0, 0), at('b', 2, 2), at('c', 1, 1)], cat).cards[0].points).toBe(4);
  });

  it('perSuit row: only the same row', () => {
    const cat = catalogOf({
      a: { suits: ['seers'], info: { scoring: { kind: 'perSuit', points: 3, suit: 'seers', scope: 'row' } } },
      b: { suits: ['seers'] },
      c: { suits: ['seers'] },
    });
    expect(score([at('a', 1, 0), at('b', 1, 2), at('c', 0, 0)], cat).cards[0].points).toBe(6);
  });

  it('perSuit column: only the same column', () => {
    const cat = catalogOf({
      a: { suits: ['hunters'], info: { scoring: { kind: 'perSuit', points: 1, suit: 'hunters', scope: 'column' } } },
      b: { suits: ['hunters'] },
      c: { suits: ['hunters'] },
    });
    expect(score([at('a', 0, 1), at('b', 2, 1), at('c', 2, 2)], cat).cards[0].points).toBe(2);
  });

  it('perSuit cross: row and column, the card itself counted once', () => {
    const cat = catalogOf({
      a: { suits: ['smiths'], info: { scoring: { kind: 'perSuit', points: 1, suit: 'smiths', scope: 'cross' } } },
      b: { suits: ['smiths'] },
      c: { suits: ['smiths'] },
      d: { suits: ['smiths'] },
    });
    expect(score([at('a', 1, 1), at('b', 1, 0), at('c', 0, 1), at('d', 2, 2)], cat).cards[0].points).toBe(3);
  });

  it('perSuit does not count the card when it lacks the Suit', () => {
    const cat = catalogOf({
      a: { suits: ['seers'], info: { scoring: { kind: 'perSuit', points: 5, suit: 'smiths', scope: 'guild' } } },
      b: { suits: ['smiths'] },
    });
    expect(score([at('a', 0, 0), at('b', 0, 1)], cat).cards[0].points).toBe(5);
  });

  it('perDistinctSuit: points per different Suit in the Guild', () => {
    const cat = catalogOf({
      a: { suits: ['seers', 'smiths'], info: { scoring: { kind: 'perDistinctSuit', points: 2 } } },
      b: { suits: ['smiths'] },
      c: { suits: ['hunters'] },
    });
    expect(score([at('a', 0, 0), at('b', 0, 1), at('c', 0, 2)], cat).cards[0].points).toBe(6);
  });

  it('perMissingSuit: points per Suit absent from the Guild', () => {
    const cat = catalogOf({
      a: { suits: ['seers'], info: { scoring: { kind: 'perMissingSuit', points: 2 } } },
      b: { suits: ['smiths'] },
    });
    expect(score([at('a', 0, 0), at('b', 0, 1)], cat).cards[0].points).toBe(8);
  });

  it('ifSuitMissing: points only when no card has the Suit', () => {
    const info: CardInfo = { scoring: { kind: 'ifSuitMissing', points: 7, suit: 'hunters' } };
    const cat = catalogOf({ a: { suits: ['seers'], info }, b: { suits: ['hunters'] } });
    expect(score([at('a', 0, 0)], cat).cards[0].points).toBe(7);
    expect(score([at('a', 0, 0), at('b', 0, 1)], cat).cards[0].points).toBe(0);
  });

  it('vial: leftover Silver fills Vials in Guild order up to capacity', () => {
    const cat = catalogOf({
      v1: { info: { scoring: { kind: 'vial', capacity: 4, pointsPerSilver: 2 } } },
      v2: { info: { scoring: { kind: 'vial', capacity: 4, pointsPerSilver: 1 } } },
    });
    const r = score([at('v1', 0, 0), at('v2', 0, 1)], cat, 6);
    expect(r.cards.map((c) => c.points)).toEqual([8, 2]);
  });

  it('adds 1 point per Charm and totals the Seat', () => {
    const cat = catalogOf({ a: { suits: ['seers'], info: { scoring: { kind: 'perDistinctSuit', points: 3 } } } });
    const r = score([at('a', 0, 0)], cat, 0, 4);
    expect(r.charmPoints).toBe(4);
    expect(r.total).toBe(3 + 4);
  });

  it('scores every Seat of a finished game', () => {
    const end = playBots(2, 4);
    const results = mockScores(end);
    expect(results).toHaveLength(2);
    for (const r of results) {
      expect(r.cards).toHaveLength(9);
      expect(r.total).toBe(r.cards.reduce((n, c) => n + c.points, 0) + r.charmPoints);
    }
  });
});
