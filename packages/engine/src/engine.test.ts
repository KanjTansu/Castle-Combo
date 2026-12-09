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

  it('gives every Seat 15 Silver and 2 Charms', () => {
    const state = createGame({ seatCount: 3, adventurers }, 42);
    expect(state.seats.map((s) => [s.silver, s.charms])).toEqual([
      [15, 2],
      [15, 2],
      [15, 2],
    ]);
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
    const actions = legalActions(state, active).filter((a) => a.type === 'hire');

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

// A Table whose Open market is exactly the given Daylight adventurers, all face up.
const tableWith = (daylight: AdventurerDef[], moonlit: AdventurerDef[] = cards('moonlit', 3)) => {
  const state = createGame({ seatCount: 2, adventurers: [...moonlit, ...daylight] }, 42);
  return { state, seat: state.activeSeat };
};
const hires = (state: GameState, seat: number) => legalActions(state, seat).filter((a) => a.type === 'hire');

describe('Silver and costs', () => {
  it('hiring an adventurer pays its cost in Silver', () => {
    const { state, seat } = tableWith([
      { id: 'd-4', market: 'daylight', cost: 4 },
      ...cards('daylight', 2),
    ]);
    const next = play(state, seat, { type: 'hire', adventurerId: 'd-4', row: 1, col: 1 });
    expect(next.seats[seat].silver).toBe(11);
    expect(next.seats[1 - seat].silver).toBe(15);
  });

  it('does not offer a hire the player cannot afford', () => {
    const { state, seat } = tableWith([
      { id: 'd-4', market: 'daylight', cost: 4 },
      { id: 'd-3', market: 'daylight', cost: 3 },
      ...cards('daylight', 1),
    ]);
    state.seats[seat].silver = 3;
    const hirable = new Set(hires(state, seat).map((a) => a.adventurerId));
    expect(hirable).toEqual(new Set(['d-3', 'daylight-1']));
    expect(applyAction(state, seat, { type: 'hire', adventurerId: 'd-4', row: 1, col: 1 })).toEqual({ ok: false, error: 'illegal-action' });
  });
});

describe('discounts', () => {
  const discounters: AdventurerDef[] = [
    { id: 'day-1', market: 'moonlit', cost: 0, discount: { market: 'daylight', amount: 1 } },
    { id: 'day-2', market: 'moonlit', cost: 0, discount: { market: 'daylight', amount: 2 } },
    { id: 'moon-1', market: 'moonlit', cost: 0, discount: { market: 'moonlit', amount: 1 } },
  ];
  const inGuild = (state: GameState, seat: number, ids: string[]) =>
    ids.forEach((adventurerId, col) => state.seats[seat].guild.push({ adventurerId, row: 0, col }));

  it('stacks the discounts for the hired adventurer\'s market only', () => {
    const { state, seat } = tableWith([{ id: 'd-5', market: 'daylight', cost: 5 }, ...cards('daylight', 2)], [...discounters, ...cards('moonlit', 3)]);
    inGuild(state, seat, ['day-1', 'day-2', 'moon-1']);
    expect(play(state, seat, { type: 'hire', adventurerId: 'd-5', row: 1, col: 0 }).seats[seat].silver).toBe(15 - 2);
  });

  it('never lowers a cost below 0', () => {
    const { state, seat } = tableWith([{ id: 'd-1', market: 'daylight', cost: 1 }, ...cards('daylight', 2)], [...discounters, ...cards('moonlit', 3)]);
    inGuild(state, seat, ['day-1', 'day-2']);
    expect(play(state, seat, { type: 'hire', adventurerId: 'd-1', row: 1, col: 0 }).seats[seat].silver).toBe(15);
  });

  it('lets a cheaper hire become affordable', () => {
    const { state, seat } = tableWith([{ id: 'd-5', market: 'daylight', cost: 5 }, ...cards('daylight', 2)], [...discounters, ...cards('moonlit', 3)]);
    inGuild(state, seat, ['day-2']);
    state.seats[seat].silver = 3;
    expect(hires(state, seat).some((a) => a.adventurerId === 'd-5')).toBe(true);
  });

  it('does not apply the discount of the adventurer being hired', () => {
    const { state, seat } = tableWith([
      { id: 'self', market: 'daylight', cost: 3, discount: { market: 'daylight', amount: 2 } },
      ...cards('daylight', 2),
    ]);
    const next = play(state, seat, { type: 'hire', adventurerId: 'self', row: 1, col: 1 });
    expect(next.seats[seat].silver).toBe(12);
  });
});

describe('Bottled curse', () => {
  it('takes any Open market adventurer face down, even one the player cannot afford, for 6 Silver and 2 Charms', () => {
    const { state, seat } = tableWith([{ id: 'd-7', market: 'daylight', cost: 7 }, ...cards('daylight', 3)]);
    state.seats[seat].silver = 0;
    expect(hires(state, seat).some((a) => a.adventurerId === 'd-7')).toBe(false);

    const next = play(state, seat, { type: 'bottle', adventurerId: 'd-7', row: 1, col: 1 });

    expect(next.seats[seat]).toMatchObject({ silver: 6, charms: 4, guild: [{ adventurerId: 'd-7', row: 1, col: 1, bottled: true }] });
    expect(next.markets.daylight.faceUp).not.toContain('d-7');
    expect(next.markets.daylight.faceUp).toHaveLength(3);
    expect(next.activeSeat).toBe(1 - seat);
  });

  it('is offered for every Open market adventurer into every empty spot', () => {
    const { state, seat } = tableWith(cards('daylight', 3));
    expect(legalActions(state, seat).filter((a) => a.type === 'bottle')).toHaveLength(3 * 9);
  });

  it('gives no discount', () => {
    const { state, seat } = tableWith([
      { id: 'disc', market: 'daylight', cost: 0, discount: { market: 'daylight', amount: 3 } },
      { id: 'd-4', market: 'daylight', cost: 4 },
      ...cards('daylight', 2),
    ]);
    const bottled = play(state, seat, { type: 'bottle', adventurerId: 'disc', row: 1, col: 1 });
    const back = play(bottled, 1 - seat, hires(bottled, 1 - seat).find((a) => a.adventurerId !== 'd-4')!);
    const next = play(back, seat, { type: 'hire', adventurerId: 'd-4', row: 1, col: 0 });
    expect(next.seats[seat].silver).toBe(15 + 6 - 4);
  });
});

describe('Guild placement', () => {
  const spots = (state: GameState, seat: number) =>
    hires(state, seat)
      .filter((a) => a.adventurerId === state.markets.daylight.faceUp[0])
      .map((a) => `${a.row},${a.col}`)
      .sort();
  const withGuild = (cells: [number, number][]) => {
    const { state, seat } = tableWith(cards('daylight', 3), cards('moonlit', 12));
    cells.forEach(([row, col], i) => state.seats[seat].guild.push({ adventurerId: `moonlit-${i + 1}`, row, col }));
    return { state, seat };
  };

  it('lets the first adventurer go on any spot', () => {
    const { state, seat } = withGuild([]);
    expect(spots(state, seat)).toEqual(['0,0', '0,1', '0,2', '1,0', '1,1', '1,2', '2,0', '2,1', '2,2']);
  });

  it('then offers only spots orthogonally adjacent to the Guild, growing in any direction', () => {
    const { state, seat } = withGuild([[0, 2]]);
    expect(spots(state, seat)).toEqual(['-1,2', '0,1', '0,3', '1,2']);
    const adventurerId = state.markets.daylight.faceUp[0];
    expect(applyAction(state, seat, { type: 'hire', adventurerId, row: 2, col: 2 })).toEqual({ ok: false, error: 'illegal-action' });
    expect(applyAction(state, seat, { type: 'bottle', adventurerId, row: 1, col: 1 })).toEqual({ ok: false, error: 'illegal-action' });
  });

  it('never offers a spot that would make a fourth column or row', () => {
    const row = withGuild([[0, 0], [0, 1], [0, 2]]);
    expect(spots(row.state, row.seat)).toEqual(['-1,0', '-1,1', '-1,2', '1,0', '1,1', '1,2']);
    const corner = withGuild([[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]]);
    expect(spots(corner.state, corner.seat)).toEqual(['1,1', '1,2', '2,1']);
  });

  it('ends every game with each Guild a full 3×3 grid', () => {
    for (const seed of [1, 2, 3]) {
      let state = createGame(config, seed);
      for (let turn = 0; state.phase === 'playing'; turn++) {
        const actions = legalActions(state, state.activeSeat);
        // step through different spots each turn so Guilds grow in varied shapes
        state = play(state, state.activeSeat, actions[(turn * 7) % actions.length]);
      }
      for (const { guild } of state.seats) {
        const rows = new Set(guild.map((p) => p.row));
        const cols = new Set(guild.map((p) => p.col));
        expect([guild.length, rows.size, cols.size, new Set(guild.map((p) => `${p.row},${p.col}`)).size]).toEqual([9, 3, 3, 9]);
      }
    }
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
