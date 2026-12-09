import { describe, expect, it } from 'vitest';
import { applyAction, createGame, finalScores, legalActions, type AdventurerDef, type GameState } from './index.ts';

const cards = (market: 'moonlit' | 'daylight', n: number): AdventurerDef[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${market}-${i + 1}`, market, cost: 0 }));

const adventurers = [...cards('moonlit', 10), ...cards('daylight', 30)];
const config = { seatCount: 2, adventurers };

describe('createGame', () => {
  it('deals 3 face-up adventurers to each market and starts the Moon at the Daylight Stalls', () => {
    const state = createGame(config, 42);
    expect(state.markets.moonlit.faceUp).toHaveLength(3);
    expect(state.markets.daylight.faceUp).toHaveLength(3);
    expect(state.markets.moonlit.faceUp.every((id) => id.startsWith('moonlit'))).toBe(true);
    expect(state.moon).toBe('daylight');
  });

  it('is deterministic for a seed and shuffles differently for another seed', () => {
    expect(createGame(config, 42)).toEqual(createGame(config, 42));
    expect(createGame(config, 42).markets.daylight.deck).not.toEqual(createGame(config, 7).markets.daylight.deck);
  });
});

describe('legalActions', () => {
  it('offers only the active seat a hire of each Open market adventurer into each empty Guild spot', () => {
    const state = createGame(config, 42);
    const active = state.activeSeat;
    const other = 1 - active;
    const actions = legalActions(state, active);

    expect(legalActions(state, other)).toEqual([]);
    expect(actions).toHaveLength(3 * 9);
    expect(new Set(actions.map((a) => a.adventurerId))).toEqual(new Set(state.markets.daylight.faceUp));
    expect(actions).toContainEqual({ type: 'hire', adventurerId: state.markets.daylight.faceUp[0], row: 2, col: 1 });
  });
});

const play = (state: GameState, seat: number, action: Parameters<typeof applyAction>[2]) => {
  const result = applyAction(state, seat, action);
  if (!result.ok) throw new Error(result.error);
  return result.state;
};

describe('applyAction: hire', () => {
  it('places the adventurer in the Guild, refills the Open market and passes the turn', () => {
    const state = createGame(config, 42);
    const seat = state.activeSeat;
    const hired = state.markets.daylight.faceUp[1];
    const nextDeckTop = state.markets.daylight.deck[0];

    const next = play(state, seat, { type: 'hire', adventurerId: hired, row: 1, col: 1 });

    expect(next.seats[seat].guild).toEqual([{ adventurerId: hired, row: 1, col: 1 }]);
    expect(next.markets.daylight.faceUp).toHaveLength(3);
    expect(next.markets.daylight.faceUp).not.toContain(hired);
    expect(next.markets.daylight.faceUp).toContain(nextDeckTop);
    expect(next.activeSeat).toBe(1 - seat);
    expect(state.seats[seat].guild).toEqual([]);
  });

  it('rejects an action from a seat that is not active', () => {
    const state = createGame(config, 42);
    const action = legalActions(state, state.activeSeat)[0];
    expect(applyAction(state, 1 - state.activeSeat, action)).toEqual({ ok: false, error: 'illegal-action' });
  });

  it('rejects a hire that is not in legalActions', () => {
    const state = createGame(config, 42);
    const seat = state.activeSeat;
    const notInMarket = state.markets.moonlit.faceUp[0];
    expect(applyAction(state, seat, { type: 'hire', adventurerId: notInMarket, row: 0, col: 0 })).toEqual({ ok: false, error: 'illegal-action' });
    expect(applyAction(state, seat, { type: 'hire', adventurerId: state.markets.daylight.faceUp[0], row: 3, col: 0 })).toEqual({ ok: false, error: 'illegal-action' });
  });
});

describe('game end', () => {
  it('ends once every seat has 9 adventurers, with no legal actions left', () => {
    let state = createGame(config, 42);
    let turns = 0;
    while (legalActions(state, state.activeSeat).length > 0) {
      state = play(state, state.activeSeat, legalActions(state, state.activeSeat)[0]);
      turns++;
    }
    expect(turns).toBe(18);
    expect(state.seats.map((s) => s.guild.length)).toEqual([9, 9]);
    expect(state.phase).toBe('ended');
    expect(finalScores(state)).toEqual([
      { seat: 0, total: 0 },
      { seat: 1, total: 0 },
    ]);
  });
});
