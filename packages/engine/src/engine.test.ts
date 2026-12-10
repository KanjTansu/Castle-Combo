import { describe, expect, it } from 'vitest';
import { applyAction, createGame, finalScores, hireCost, legalActions, previewPlacement, projectedScores, turnsUntilMoonfall, type AdventurerDef, type GameState, type PlaceAction, type Position, type SeatState } from './index.ts';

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

  it('gives every Seat 15 Silver and 2 Charms, the opening Seat included', () => {
    // Between them these seeds let every Seat of a 3-Seat Table open.
    const games = [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => createGame({ seatCount: 3, adventurers }, seed));
    expect(new Set(games.map((g) => g.firstSeat))).toEqual(new Set([0, 1, 2]));
    for (const { seats } of games) expect(seats.map((s) => [s.silver, s.charms])).toEqual([[15, 2], [15, 2], [15, 2]]);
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
    const actions = legalActions(state, active).filter((a): a is PlaceAction => a.type === 'hire');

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
const tableWith = (daylight: AdventurerDef[], moonlit: AdventurerDef[] = cards('moonlit', 3), seatCount = 2) => {
  const state = createGame({ seatCount, adventurers: [...moonlit, ...daylight] }, 42);
  // no Moonfall unless a test schedules one
  state.moonfallAfter = null;
  state.moonfallSchedule = [];
  return { state, seat: state.activeSeat };
};
const hires = (state: GameState, seat: number) => legalActions(state, seat).filter((a): a is PlaceAction => a.type === 'hire');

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

describe('Charms', () => {
  const charmActions = (state: GameState, seat: number) => legalActions(state, seat).filter((a) => a.type === 'moveMoon' || a.type === 'refreshMarket');

  it('spends one Charm to move the Moon to the other market, and the same seat then hires from it', () => {
    const { state, seat } = tableWith(cards('daylight', 6));
    const next = play(state, seat, { type: 'moveMoon' });
    expect(next.moon).toBe('moonlit');
    expect(next.seats[seat].charms).toBe(1);
    expect(next.activeSeat).toBe(seat);
    expect(new Set(hires(next, seat).map((a) => a.adventurerId))).toEqual(new Set(next.markets.moonlit.faceUp));
  });

  it('allows at most one Charm per turn, and again on the next turn', () => {
    const { state, seat } = tableWith(cards('daylight', 6));
    expect(charmActions(state, seat)).toEqual([{ type: 'moveMoon' }, { type: 'refreshMarket' }]);
    const spent = play(state, seat, { type: 'refreshMarket' });
    expect(charmActions(spent, seat)).toEqual([]);
    expect(applyAction(spent, seat, { type: 'moveMoon' })).toEqual({ ok: false, error: 'illegal-action' });
    const nextTurn = play(spent, seat, hires(spent, seat)[0]);
    expect(charmActions(nextTurn, 1 - seat)).toHaveLength(2);
  });

  it('needs a Charm to spend', () => {
    const { state, seat } = tableWith(cards('daylight', 6));
    state.seats[seat].charms = 0;
    expect(charmActions(state, seat)).toEqual([]);
  });

  it('refreshes the Open market: its 3 adventurers go to the discard pile and 3 new ones are revealed', () => {
    const { state, seat } = tableWith(cards('daylight', 6));
    const old = state.markets.daylight.faceUp;
    const next = play(state, seat, { type: 'refreshMarket' });
    expect(next.markets.daylight.discard).toEqual(old);
    expect(next.markets.daylight.faceUp).toEqual(state.markets.daylight.deck);
    expect(next.markets.daylight.deck).toEqual([]);
    expect(next.seats[seat].charms).toBe(1);
    expect(next.markets.moonlit).toEqual(state.markets.moonlit);
  });
});

describe('Moon icons', () => {
  const iconCards: AdventurerDef[] = [
    { id: 'to-moon', market: 'daylight', cost: 0, moon: 'moonlit' },
    { id: 'plain', market: 'daylight', cost: 0 },
    ...cards('daylight', 1),
  ];

  it('moves the Moon to the market on the hired adventurer\'s Moon icon', () => {
    const { state, seat } = tableWith(iconCards);
    expect(play(state, seat, { type: 'hire', adventurerId: 'to-moon', row: 0, col: 0 }).moon).toBe('moonlit');
  });

  it('does not move the Moon for a card without an icon or for a Bottled curse', () => {
    const { state, seat } = tableWith(iconCards);
    expect(play(state, seat, { type: 'hire', adventurerId: 'plain', row: 0, col: 0 }).moon).toBe('daylight');
    expect(play(state, seat, { type: 'bottle', adventurerId: 'to-moon', row: 0, col: 0 }).moon).toBe('daylight');
  });
});

describe('market refill', () => {
  it('refills both markets to 3 after each turn', () => {
    const { state, seat } = tableWith(cards('daylight', 6));
    state.markets.moonlit.faceUp.pop();
    state.markets.moonlit.deck.push('moonlit-3');
    const next = play(state, seat, hires(state, seat)[0]);
    expect(next.markets.daylight.faceUp).toHaveLength(3);
    expect(next.markets.moonlit.faceUp).toHaveLength(3);
  });

  it('shuffles the discard pile into a new deck when the deck is empty', () => {
    const { state, seat } = tableWith(cards('daylight', 6));
    const daylight = state.markets.daylight;
    daylight.discard = daylight.deck;
    daylight.deck = [];
    const next = play(state, seat, { type: 'hire', adventurerId: daylight.faceUp[0], row: 0, col: 0 });
    expect(next.markets.daylight.faceUp).toHaveLength(3);
    expect(next.markets.daylight.deck.length + next.markets.daylight.discard.length).toBe(2);
    expect(next.markets.daylight.discard).toEqual([]);
  });

  it('lets a short market play on with what it has, then closes it and keeps the Moon at the remaining market', () => {
    const { state } = tableWith(cards('daylight', 3), [
      { id: 'to-day', market: 'moonlit', cost: 0, moon: 'daylight' },
      ...cards('moonlit', 9),
    ], 3);
    let game = state;
    const hireFirst = () => {
      const seat = game.activeSeat;
      game = play(game, seat, hires(game, seat)[0]);
    };
    hireFirst();
    expect(game.markets.daylight.faceUp).toHaveLength(2);
    expect(game.moon).toBe('daylight');
    hireFirst();
    hireFirst();
    expect(game.markets.daylight.faceUp).toEqual([]);
    expect(game.moon).toBe('moonlit');
    // A Moonfall still scheduled for this Round no longer happens.
    game.moonfallAfter = game.activeSeat;
    expect(turnsUntilMoonfall(game)).toBeNull();
    expect(legalActions(game, game.activeSeat).some((a) => a.type === 'moveMoon')).toBe(false);
    expect(legalActions(game, game.activeSeat).some((a) => a.type === 'refreshMarket')).toBe(true);
    // A Moon icon pointing at the closed market no longer moves the Moon.
    const seat = game.activeSeat;
    if (!game.markets.moonlit.faceUp.includes('to-day')) game.markets.moonlit.faceUp[0] = 'to-day';
    game = play(game, seat, { type: 'hire', adventurerId: 'to-day', row: 0, col: 1 });
    expect(game.moon).toBe('moonlit');
  });
});

describe('Moonfall', () => {
  const plain = cards('daylight', 9);
  const hireFirst = (game: GameState) => play(game, game.activeSeat, hires(game, game.activeSeat)[0]);

  it("switches the Moon to the other market after the scheduled Seat's turn, and only then", () => {
    const { state } = tableWith(plain, cards('moonlit', 9), 3);
    state.moonfallAfter = (state.activeSeat + 1) % 3;
    const afterOne = hireFirst(state);
    const afterTwo = hireFirst(afterOne);
    const afterThree = hireFirst(afterTwo);
    expect([afterOne.moon, afterTwo.moon, afterThree.moon]).toEqual(['daylight', 'moonlit', 'moonlit']);
    // the next Round has none scheduled
    expect(hireFirst(hireFirst(hireFirst(afterThree))).moon).toBe('moonlit');
  });

  it("fires after that Seat's Moon icon, so the next Seat opens its turn at the other market", () => {
    const { state } = tableWith([{ id: 'to-moon', market: 'daylight', cost: 0, moon: 'moonlit' }, ...cards('daylight', 8)]);
    const first = play(state, state.activeSeat, hires(state, state.activeSeat).find((a) => a.adventurerId !== 'to-moon')!);
    first.moonfallAfter = first.activeSeat;
    const last = play(first, first.activeSeat, { type: 'hire', adventurerId: 'to-moon', row: 0, col: 0 });
    expect(last.moon).toBe('daylight');
  });

  it("counts the turns until this Round's Moonfall, the current turn included, and null when the Round has none left", () => {
    const { state } = tableWith(plain, cards('moonlit', 9), 3);
    state.moonfallAfter = (state.activeSeat + 1) % 3;
    state.moonfallSchedule = [state.activeSeat, null];
    const counts = [state];
    for (let i = 0; i < 7; i++) counts.push(hireFirst(counts[i]));
    expect(counts.map(turnsUntilMoonfall)).toEqual([2, 1, null, 1, null, null, null, null]);
    expect(turnsUntilMoonfall(play(state, state.activeSeat, { type: 'moveMoon' }))).toBe(2);
  });

  // Plays a whole game of plain adventurers (no Moon icons, markets never close) and lists every Moonfall.
  const moonfallsOf = (seatCount: number, seed: number) => {
    let game = createGame({ seatCount, adventurers: [...cards('moonlit', 60), ...cards('daylight', 60)] }, seed);
    const falls: { turn: number; opens: number }[] = [];
    for (let turn = 0; game.phase === 'playing'; turn++) {
      const next = hireFirst(game);
      const fell = next.moon !== game.moon;
      // the counter announces exactly the Moonfalls that happen
      expect(turnsUntilMoonfall(game) === 1).toBe(fell);
      if (game.activeSeat === game.firstSeat && turnsUntilMoonfall(game) !== null) expect(turnsUntilMoonfall(game)).toBeLessThanOrEqual(seatCount);
      if (fell) falls.push({ turn, opens: next.activeSeat });
      game = next;
    }
    return { falls, firstSeat: game.firstSeat };
  };

  it.each([[2, 7], [3, 5], [4, 7], [5, 5]])('happens a set number of times in a %i-Seat game (%i), at most once per Round, never after the last turn', (seatCount, count) => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      const { falls } = moonfallsOf(seatCount, seed);
      expect(falls).toHaveLength(count);
      expect(new Set(falls.map((f) => Math.floor(f.turn / seatCount))).size).toBe(count);
      expect(falls.every((f) => f.turn < seatCount * 9 - 1)).toBe(true);
    }
  });

  it.each([[2, 3, 4], [3, 1, 2], [4, 1, 2], [5, 1, 1]])('makes the opening Seat of a %i-Seat game open its turn after Moonfall %i times and every other Seat %i times', (seatCount, opening, other) => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      const { falls, firstSeat } = moonfallsOf(seatCount, seed);
      const perSeat = Array(seatCount).fill(0);
      for (const { opens } of falls) {
        perSeat[opens]++;
        // at no point is another Seat ahead of the rest by more than one turn after Moonfall; the opening Seat,
        // skipped once, is never ahead by more than one or behind by more than two
        const others = perSeat.filter((_, seat) => seat !== firstSeat);
        expect(Math.max(...others) - Math.min(...others)).toBeLessThanOrEqual(1);
        expect(perSeat[firstSeat] - Math.min(...others)).toBeLessThanOrEqual(1);
        expect(Math.max(...others) - perSeat[firstSeat]).toBeLessThanOrEqual(2);
      }
      expect(perSeat).toEqual(perSeat.map((_, seat) => (seat === firstSeat ? opening : other)));
    }
  });

  it('falls in different Rounds and after different Seats from game to game', () => {
    const turns = [1, 2, 3, 4, 5].map((seed) => moonfallsOf(4, seed).falls.map((f) => f.turn).join());
    expect(new Set(turns).size).toBeGreaterThan(1);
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
    expect(finalScores(state).map((s) => s.adventurers.length)).toEqual([9, 9]);
  });
});

describe('abilities', () => {
  const hunter = (id: string, ability?: AdventurerDef['ability']): AdventurerDef => ({ id, market: 'daylight', cost: 0, suits: ['hunters'], ability });
  const hireOf = (state: GameState, seat: number, adventurerId: string, row = 1, col = 1, neighbor?: 'before' | 'after') =>
    play(state, seat, { type: 'hire', adventurerId, row, col, ...(neighbor && { neighbor }) });

  it('gives the hiring player a flat gain of Silver and Charms', () => {
    const { state, seat } = tableWith([hunter('gift', [{ to: 'self', silver: 2, charms: 1 }]), ...cards('daylight', 2)]);
    expect(hireOf(state, seat, 'gift').seats[seat]).toMatchObject({ silver: 17, charms: 3 });
  });

  it('gains per matching Suit in the Guild, counting the placed adventurer itself, but not Bottled curses', () => {
    const { state, seat } = tableWith(
      [hunter('tracker', [{ to: 'self', silver: 1, per: { suit: 'hunters' } }]), ...cards('daylight', 2)],
      [hunter('h-1'), hunter('h-2'), { id: 'seer', market: 'moonlit', cost: 0, suits: ['seers'] }, ...cards('moonlit', 3)],
    );
    state.seats[seat].guild.push({ adventurerId: 'h-1', row: 0, col: 0 }, { adventurerId: 'h-2', row: 0, col: 1, bottled: true }, { adventurerId: 'seer', row: 0, col: 2 });
    expect(hireOf(state, seat, 'tracker').seats[seat].silver).toBe(15 + 2);
  });

  it('gains twice for an adventurer with a doubled Suit', () => {
    const { state, seat } = tableWith(
      [hunter('tracker', [{ to: 'self', silver: 1, per: { suit: 'hunters' } }]), ...cards('daylight', 2)],
      [{ id: 'twin', market: 'daylight', cost: 0, suits: ['hunters', 'hunters'] }, ...cards('moonlit', 3)],
    );
    state.seats[seat].guild.push({ adventurerId: 'twin', row: 0, col: 1 });
    expect(hireOf(state, seat, 'tracker').seats[seat].silver).toBe(15 + 3);
  });

  it('gains per adventurer from a market, and per Bottled curse', () => {
    const { state, seat } = tableWith(
      [
        hunter('sun', [{ to: 'self', silver: 1, per: { market: 'daylight' } }]),
        hunter('bottles', [{ to: 'self', charms: 1, per: { bottled: true } }]),
        ...cards('daylight', 1),
      ],
      cards('moonlit', 6),
    );
    state.seats[seat].guild.push({ adventurerId: 'moonlit-1', row: 0, col: 0 }, { adventurerId: 'moonlit-2', row: 0, col: 1, bottled: true });
    expect(hireOf(state, seat, 'sun').seats[seat].silver).toBe(15 + 1);
    expect(hireOf(state, seat, 'bottles').seats[seat].charms).toBe(2 + 1);
  });

  it('asks which neighbor gains: the Seat before or after the hiring player', () => {
    const { state, seat } = tableWith([hunter('friend', [{ to: 'neighbor', silver: 3 }]), ...cards('daylight', 2)], cards('moonlit', 3), 3);
    const choices = hires(state, seat).filter((a) => a.adventurerId === 'friend' && a.row === 1 && a.col === 1);
    expect(choices.map((a) => a.neighbor)).toEqual(['before', 'after']);
    expect(applyAction(state, seat, { type: 'hire', adventurerId: 'friend', row: 1, col: 1 })).toEqual({ ok: false, error: 'illegal-action' });
    const [before, after] = [(seat + 2) % 3, (seat + 1) % 3];
    expect(hireOf(state, seat, 'friend', 1, 1, 'before').seats.map((s) => s.silver)).toEqual([0, 1, 2].map((s) => (s === before ? 18 : 15)));
    expect(hireOf(state, seat, 'friend', 1, 1, 'after').seats.map((s) => s.silver)).toEqual([0, 1, 2].map((s) => (s === after ? 18 : 15)));
  });

  it('with 2 seats, both neighbor choices reach the same opponent', () => {
    const { state, seat } = tableWith([hunter('friend', [{ to: 'neighbor', charms: 1 }]), ...cards('daylight', 2)]);
    expect(hireOf(state, seat, 'friend', 1, 1, 'before').seats[1 - seat].charms).toBe(3);
    expect(hireOf(state, seat, 'friend', 1, 1, 'after').seats[1 - seat].charms).toBe(3);
  });

  it('gains per matching adventurer in the chosen neighbor\'s Guild, not the hiring player\'s own', () => {
    const { state, seat } = tableWith(
      [hunter('spy', [{ to: 'self', silver: 1, per: { suit: 'hunters' } }, { to: 'self', charms: 1, per: { suit: 'seers' }, of: 'neighbor' }]), ...cards('daylight', 2)],
      [{ id: 's-1', market: 'moonlit', cost: 0, suits: ['seers'] }, { id: 's-2', market: 'moonlit', cost: 0, suits: ['seers'] }, { id: 's-3', market: 'moonlit', cost: 0, suits: ['seers'] }, ...cards('moonlit', 3)],
      3,
    );
    const [before, after] = [(seat + 2) % 3, (seat + 1) % 3];
    state.seats[seat].guild.push({ adventurerId: 's-3', row: 0, col: 1 });
    state.seats[before].guild.push({ adventurerId: 's-1', row: 0, col: 0 }, { adventurerId: 's-2', row: 0, col: 1 });
    state.seats[after].guild.push({ adventurerId: 's-1', row: 0, col: 0 }, { adventurerId: 's-2', row: 0, col: 1, bottled: true });

    expect(hires(state, seat).filter((a) => a.adventurerId === 'spy' && a.row === 1 && a.col === 1).map((a) => a.neighbor)).toEqual(['before', 'after']);
    expect(applyAction(state, seat, { type: 'hire', adventurerId: 'spy', row: 1, col: 1 })).toEqual({ ok: false, error: 'illegal-action' });
    // 1 Silver for the spy itself (a Hunter in its own Guild); Charms for the neighbor's face-up Seers only
    const viaBefore = hireOf(state, seat, 'spy', 1, 1, 'before');
    expect(viaBefore.seats[seat]).toMatchObject({ silver: 16, charms: 2 + 2 });
    expect(viaBefore.seats[before]).toMatchObject({ silver: 15, charms: 2 });
    expect(hireOf(state, seat, 'spy', 1, 1, 'after').seats[seat]).toMatchObject({ silver: 16, charms: 2 + 1 });
  });

  it('an OR ability gives exactly the side the hiring player picks, both counted in the chosen neighbor\'s Guild', () => {
    const smith = (id: string): AdventurerDef => ({ id, market: 'moonlit', cost: 0, suits: ['smiths'] });
    const { state, seat } = tableWith(
      [
        hunter('blacksmith', [
          { to: 'self', silver: 1, per: { suit: 'hunters' }, of: 'neighbor', or: 0 },
          { to: 'self', charms: 1, per: { suit: 'smiths' }, of: 'neighbor', or: 1 },
        ]),
        hunter('h-1'),
        ...cards('daylight', 1),
      ],
      [smith('m-1'), smith('m-2'), smith('m-3'), ...cards('moonlit', 3)],
      3,
    );
    const after = (seat + 1) % 3;
    state.seats[after].guild.push({ adventurerId: 'h-1', row: 0, col: 0 }, { adventurerId: 'm-1', row: 0, col: 1 }, { adventurerId: 'm-2', row: 0, col: 2 }, { adventurerId: 'm-3', row: 1, col: 0 });

    const offered = hires(state, seat).filter((a) => a.adventurerId === 'blacksmith' && a.row === 1 && a.col === 1);
    expect(offered.map((a) => [a.neighbor, a.choice])).toEqual([['before', 0], ['before', 1], ['after', 0], ['after', 1]]);
    expect(applyAction(state, seat, { type: 'hire', adventurerId: 'blacksmith', row: 1, col: 1, neighbor: 'after' })).toEqual({ ok: false, error: 'illegal-action' });

    const hire = (neighbor: 'before' | 'after', choice: 0 | 1): PlaceAction => ({ type: 'hire', adventurerId: 'blacksmith', row: 1, col: 1, neighbor, choice });
    expect(play(state, seat, hire('after', 0)).seats[seat]).toMatchObject({ silver: 15 + 1, charms: 2 });
    expect(play(state, seat, hire('after', 1)).seats[seat]).toMatchObject({ silver: 15, charms: 2 + 3 });
    expect(play(state, seat, hire('before', 1)).seats[seat]).toMatchObject({ silver: 15, charms: 2 });
    expect(previewPlacement(state, seat, hire('after', 1))).toMatchObject({ silver: 0, charms: 3 });
    // a Bottled curse applies no ability, so it needs no neighbor and no side
    expect(legalActions(state, seat)).toContainEqual({ type: 'bottle', adventurerId: 'blacksmith', row: 1, col: 1 });
  });

  it('gives every opponent their gain, counted in the hiring player\'s Guild, alongside the player\'s own', () => {
    const { state, seat } = tableWith(
      [hunter('feast', [{ to: 'opponents', silver: 1, per: { suit: 'hunters' } }, { to: 'self', silver: 4 }]), ...cards('daylight', 2)],
      cards('moonlit', 3),
      3,
    );
    expect(hireOf(state, seat, 'feast').seats.map((s) => s.silver)).toEqual([0, 1, 2].map((s) => (s === seat ? 19 : 16)));
  });

  it('does nothing when the adventurer is taken as a Bottled curse', () => {
    const { state, seat } = tableWith([hunter('gift', [{ to: 'opponents', silver: 5 }]), ...cards('daylight', 2)]);
    const next = play(state, seat, { type: 'bottle', adventurerId: 'gift', row: 1, col: 1 });
    expect(next.seats[1 - seat].silver).toBe(15);
    expect(legalActions(state, seat).filter((a) => a.type === 'bottle' && a.adventurerId === 'gift')).toHaveLength(9);
  });
});

describe('finalScores', () => {
  const card = (id: string, suits: AdventurerDef['suits'], scoring?: AdventurerDef['scoring']): AdventurerDef => ({ id, market: 'daylight', cost: 0, suits, scoring });
  // Seat 0 holds the given Guild; seat 1 is empty. Each entry is [card, row, col, bottled?].
  const scoresFor = (guild: [AdventurerDef, number, number, boolean?][], seat0: Partial<SeatState> = {}, seat1: Partial<SeatState> = {}) => {
    const state = createGame({ seatCount: 2, adventurers: guild.map(([def]) => def) }, 1);
    state.seats[0] = { guild: guild.map(([def, row, col, bottled]) => ({ adventurerId: def.id, row, col, ...(bottled && { bottled: true as const }) })), silver: 0, charms: 0, ...seat0 };
    state.seats[1] = { guild: [], silver: 0, charms: 0, ...seat1 };
    return finalScores(state);
  };
  const pointsOf = (guild: Parameters<typeof scoresFor>[0], id: string) => scoresFor(guild)[0].adventurers.find((a) => a.adventurerId === id)!.points;

  it('scores per Suit in the Guild, counting itself, while Bottled curses score nothing and provide no Suit', () => {
    const guild: Parameters<typeof scoresFor>[0] = [
      [card('scorer', ['hunters'], { type: 'per', points: 2, suit: 'hunters' }), 0, 0],
      [card('both', ['hunters', 'smiths']), 0, 1],
      [card('hidden', ['hunters'], { type: 'per', points: 9, suit: 'hunters' }), 0, 2, true],
    ];
    expect(pointsOf(guild, 'scorer')).toBe(4);
    expect(pointsOf(guild, 'hidden')).toBe(0);
  });

  it('scores per adventurer in its row, its column, or both (the cross)', () => {
    const hunter = (id: string, row: number, col: number): [AdventurerDef, number, number] => [card(id, ['hunters']), row, col];
    const others = [hunter('w', 1, 0), hunter('e', 1, 2), hunter('n', 0, 1), hunter('far', 2, 2), [card('plain', ['smiths']), 2, 1] as [AdventurerDef, number, number]];
    const at = (area: 'row' | 'column' | 'cross') => pointsOf([[card('s', ['hunters'], { type: 'per', points: 1, suit: 'hunters', area }), 1, 1], ...others], 's');
    expect([at('row'), at('column'), at('cross')]).toEqual([3, 2, 4]);
  });

  it('scores per adventurer from a market in an area, counting itself, but not Bottled curses', () => {
    const from = (market: 'moonlit' | 'daylight', id: string, row: number, col: number, bottled?: boolean): [AdventurerDef, number, number, boolean?] => [{ ...card(id, []), market }, row, col, bottled];
    const guild = (market: 'moonlit' | 'daylight'): Parameters<typeof scoresFor>[0] => [
      [{ ...card('s', [], { type: 'per', points: 2, market, area: 'cross' }), market: 'moonlit' }, 1, 1],
      from('moonlit', 'w', 1, 0),
      from('daylight', 'e', 1, 2),
      from('moonlit', 'n', 0, 1),
      from('moonlit', 'curse', 2, 1, true),
      from('moonlit', 'far', 0, 0),
    ];
    expect(pointsOf(guild('moonlit'), 's')).toBe(6); // itself, w and n
    expect(pointsOf(guild('daylight'), 's')).toBe(2); // e only
  });

  it('scores per distinct Suit in its row, its column, or the cross, counting its own Suits', () => {
    const others: Parameters<typeof scoresFor>[0] = [
      [card('w', ['hunters', 'seers']), 1, 0],
      [card('e', ['smiths']), 1, 2],
      [card('n', ['alchemists']), 0, 1],
      [card('curse', ['enchanters']), 2, 1, true],
      [card('far', ['mercenaries']), 0, 0],
    ];
    const at = (area: 'row' | 'column' | 'cross') => pointsOf([[card('s', ['hunters'], { type: 'distinct', points: 2, area }), 1, 1], ...others], 's');
    expect([at('row'), at('column'), at('cross')]).toEqual([6, 4, 8]);
  });

  it('scores per distinct Suit in the Guild', () => {
    expect(
      pointsOf(
        [
          [card('d', ['hunters'], { type: 'distinct', points: 1 }), 0, 0],
          [card('a', ['hunters', 'alchemists']), 0, 1],
          [card('b', ['smiths']), 0, 2],
          [card('c', ['seers']), 1, 0],
        ],
        'd',
      ),
    ).toBe(4);
  });

  it('scores when a Suit is missing, or per missing Suit', () => {
    const base: Parameters<typeof scoresFor>[0] = [[card('h', ['hunters']), 0, 1], [card('m', ['smiths']), 0, 2]];
    expect(pointsOf([[card('x', [], { type: 'missing', points: 5, suit: 'seers' }), 0, 0], ...base], 'x')).toBe(5);
    expect(pointsOf([[card('x', [], { type: 'missing', points: 5, suit: 'hunters' }), 0, 0], ...base], 'x')).toBe(0);
    expect(pointsOf([[card('x', [], { type: 'missing', points: 2 }), 0, 0], ...base], 'x')).toBe(8);
  });

  it('scores per complete set of Suits, and per pair', () => {
    const guild: Parameters<typeof scoresFor>[0] = [
      [card('set', ['hunters'], { type: 'sets', points: 5, suits: ['hunters', 'smiths'] }), 0, 0],
      [card('pair', ['seers'], { type: 'sets', points: 3, suits: ['seers', 'seers'] }), 0, 1],
      [card('h2', ['hunters', 'seers']), 0, 2],
      [card('h3', ['hunters', 'seers']), 1, 0],
      [card('s1', ['smiths', 'seers']), 1, 1],
      [card('s2', ['smiths']), 1, 2],
    ];
    expect(pointsOf(guild, 'set')).toBe(10);
    expect(pointsOf(guild, 'pair')).toBe(6);
  });

  it('counts a doubled Suit twice per Suit and in sets, but once for distinct and missing Suits', () => {
    const twin: [AdventurerDef, number, number] = [card('twin', ['seers', 'seers']), 1, 1];
    expect(pointsOf([[card('x', [], { type: 'per', points: 2, suit: 'seers' }), 0, 0], twin], 'x')).toBe(4);
    expect(pointsOf([[card('x', [], { type: 'sets', points: 3, suits: ['seers', 'seers'] }), 0, 0], twin], 'x')).toBe(3);
    expect(pointsOf([[card('x', [], { type: 'distinct', points: 1 }), 0, 0], twin], 'x')).toBe(1);
    expect(pointsOf([[card('x', [], { type: 'missing', points: 1 }), 0, 0], twin], 'x')).toBe(5);
  });

  it('stores leftover Silver on Treasuries up to their capacity, 1 point each', () => {
    const [score] = scoresFor(
      [
        [card('big', [], { type: 'treasury', capacity: 3 }), 0, 0],
        [card('small', [], { type: 'treasury', capacity: 2 }), 0, 1],
      ],
      { silver: 7 },
    );
    expect(score.adventurers).toEqual([
      { adventurerId: 'big', points: 3, treasurySilver: 3 },
      { adventurerId: 'small', points: 2, treasurySilver: 2 },
    ]);
    expect(scoresFor([[card('big', [], { type: 'treasury', capacity: 3 }), 0, 0]], { silver: 1 })[0].total).toBe(1);
  });

  it('adds 1 point per Charm to the adventurers\' points', () => {
    const [score] = scoresFor([[card('d', ['hunters'], { type: 'distinct', points: 2 }), 0, 0]], { charms: 3 });
    expect(score).toMatchObject({ total: 5, charms: 3 });
  });

  it('breaks ties on leftover Silver, then shares the victory', () => {
    expect(scoresFor([], { charms: 2, silver: 4 }, { charms: 2, silver: 5 }).map((s) => s.winner)).toEqual([false, true]);
    expect(scoresFor([], { charms: 2, silver: 5 }, { charms: 2, silver: 5 }).map((s) => s.winner)).toEqual([true, true]);
    expect(scoresFor([], { charms: 3 }, { charms: 2, silver: 9 }).map((s) => s.winner)).toEqual([true, false]);
  });
});

describe('Position scoring', () => {
  // Each entry of `cells` is a placed card; the scorer is the first one.
  const pointsAt = (position: Position, cells: [number, number][], bottled?: true) => {
    const adventurers = cells.map((_, i): AdventurerDef => ({ id: `a${i}`, market: 'daylight', cost: 0, ...(i === 0 && { scoring: { type: 'position' as const, points: 5, position } }) }));
    const guild = cells.map(([row, col], i) => ({ adventurerId: `a${i}`, row, col, ...(i === 0 && bottled && { bottled }) }));
    return finalScores({ adventurers, seats: [{ guild, silver: 0, charms: 0 }] })[0].total;
  };
  // A finished Guild whose top left card is at (top, left), with the scorer at the given cell of it.
  const full = (row: number, col: number, top = 0, left = 0) => {
    const all = Array.from({ length: 9 }, (_, i): [number, number] => [Math.floor(i / 3), i % 3]);
    return [[row, col] as [number, number], ...all.filter(([r, c]) => r !== row || c !== col)].map(([r, c]): [number, number] => [r + top, c + left]);
  };
  const map = (position: Position, top = 0, left = 0) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => (pointsAt(position, full(r, c, top, left)) ? 'x' : '.')).join('')).join(' ');

  it.each<[Position, string]>([
    ['top-row', 'xxx ... ...'],
    ['middle-row', '... xxx ...'],
    ['bottom-row', '... ... xxx'],
    ['left-column', 'x.. x.. x..'],
    ['center-column', '.x. .x. .x.'],
    ['right-column', '..x ..x ..x'],
    ['corner', 'x.x ... x.x'],
    ['edge', '.x. x.x .x.'],
  ])('%s scores on its own cells of a finished Guild, wherever the Guild started', (position, cells) => {
    expect(map(position)).toBe(cells);
    expect(map(position, -2, -1)).toBe(cells);
  });

  it('scores its printed points once, and nothing as a Bottled curse', () => {
    expect(pointsAt('corner', full(0, 0))).toBe(5);
    expect(pointsAt('corner', full(0, 0), true)).toBe(0);
  });

  it('is not projected while the Guild can still grow so that the Position is lost', () => {
    expect(pointsAt('top-row', [[0, 0]])).toBe(0);
    expect(pointsAt('top-row', [[0, 0], [1, 0]])).toBe(0); // a row may still go on top
    expect(pointsAt('left-column', [[0, 0], [0, 1]])).toBe(0); // a column may still go on the left
    expect(pointsAt('corner', [[0, 0], [0, 1], [0, 2]])).toBe(0); // the column is settled, the row is not
  });

  it('is projected as soon as no growth can lose it', () => {
    expect(pointsAt('top-row', [[0, 0], [1, 0], [2, 0]])).toBe(5);
    expect(pointsAt('left-column', [[0, 0], [0, 1], [0, 2]])).toBe(5);
    expect(pointsAt('corner', [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2]])).toBe(5);
    expect(pointsAt('middle-row', [[0, 0], [-1, 0], [1, 0]])).toBe(5);
  });

  it('counts a Bottled curse among the placed cards that settle the Position', () => {
    const top: AdventurerDef = { id: 'top', market: 'daylight', cost: 0, scoring: { type: 'position', points: 5, position: 'top-row' } };
    const guild = [0, 1, 2].map((row) => ({ adventurerId: row ? `daylight-${row}` : 'top', row, col: 0, ...(row && { bottled: true as const }) }));
    expect(projectedScores({ adventurers: [top, ...cards('daylight', 2)], seats: [{ guild, silver: 0, charms: 0 }] })).toEqual([5]);
  });

  it('previews the points on the placement that settles the Position', () => {
    const top: AdventurerDef = { id: 'top', market: 'daylight', cost: 0, scoring: { type: 'position', points: 5, position: 'top-row' } };
    const { state, seat } = tableWith([...cards('daylight', 3), top]);
    state.seats[seat].guild.push({ adventurerId: 'top', row: 0, col: 0 }, { adventurerId: 'moonlit-1', row: 1, col: 0 });
    const place = (row: number) => previewPlacement(state, seat, { type: 'hire', adventurerId: state.markets.daylight.faceUp.find((id) => id !== 'top')!, row, col: 0 }).scoreChange;
    expect([place(2), place(-1)]).toEqual([5, 0]);
  });
});

describe('projection', () => {
  const scorer: AdventurerDef = { id: 'scorer', market: 'daylight', cost: 4, suits: ['hunters'], ability: [{ to: 'self', silver: 2, charms: 1 }], scoring: { type: 'per', points: 3, suit: 'hunters' } };
  const treasury: AdventurerDef = { id: 'treasury', market: 'moonlit', cost: 0, scoring: { type: 'treasury', capacity: 20 } };
  const table = () => {
    const { state, seat } = tableWith([scorer, ...cards('daylight', 2)], [treasury, ...cards('moonlit', 3)]);
    state.seats[seat].guild.push({ adventurerId: 'treasury', row: 0, col: 0 });
    return { state, seat };
  };

  it("projects every Seat's score as its final score if the game ended now", () => {
    const { state, seat } = table();
    // 15 Silver on the Treasury + 2 Charms; the other Seat has only its 2 Charms.
    expect(projectedScores(state)).toEqual([0, 1].map((s) => (s === seat ? 17 : 2)));
    expect(projectedScores(state)).toEqual(finalScores(state).map((s) => s.total));
  });

  it('previews the reward of the ability and the projected score change, matching the real result', () => {
    const { state, seat } = table();
    const action: PlaceAction = { type: 'hire', adventurerId: 'scorer', row: 0, col: 1 };
    const preview = previewPlacement(state, seat, action);
    // Pays 4, gains 2 Silver and 1 Charm: Treasury 13 + Charms 3 + 3 points for the Hunter.
    expect(preview).toEqual({ silver: 2, charms: 1, projectedScore: 19, scoreChange: 2 });
    const next = play(state, seat, action);
    expect(projectedScores(next)[seat]).toBe(preview.projectedScore);
    expect(next.seats[seat]).toMatchObject({ silver: 15 - 4 + preview.silver, charms: 2 + preview.charms });
    expect(state.seats[seat].guild).toHaveLength(1);
  });

  it('previews a Bottled curse as its 6 Silver and 2 Charms', () => {
    const { state, seat } = table();
    expect(previewPlacement(state, seat, { type: 'bottle', adventurerId: 'scorer', row: 0, col: 1 })).toEqual({ silver: 6, charms: 2, projectedScore: 24, scoreChange: 7 }); // the Treasury holds only 20 of the 21 Silver
  });
});

describe('Treasuries', () => {
  const chest = (id: string, capacity: number, points?: number, ability?: AdventurerDef['ability']): AdventurerDef => ({ id, market: 'moonlit', cost: 0, ability, scoring: { type: 'treasury', capacity, ...(points && { points }) } });
  const filler: AdventurerDef = { id: 'filler', market: 'daylight', cost: 0, ability: [{ to: 'self', fill: 2 }] };
  // Seat 0 holds these Treasuries in one row, each with Silver already stored on it.
  const scoresOf = (chests: [AdventurerDef, number?][], silver: number, rival: Partial<SeatState> = {}) => {
    const state = createGame({ seatCount: 2, adventurers: chests.map(([def]) => def) }, 1);
    state.seats[0] = { guild: chests.map(([def, stored], col) => ({ adventurerId: def.id, row: 0, col, ...(stored && { stored }) })), silver, charms: 0 };
    state.seats[1] = { guild: [], silver: 0, charms: 0, ...rival };
    return finalScores(state);
  };

  it('fills every face-up Treasury in the hiring Guild from the supply, losing what does not fit', () => {
    const { state, seat } = tableWith([filler, ...cards('daylight', 2)], [chest('big', 5), chest('small', 1), chest('cursed', 5), ...cards('moonlit', 3)]);
    state.seats[seat].guild.push({ adventurerId: 'big', row: 0, col: 0 }, { adventurerId: 'small', row: 0, col: 1 }, { adventurerId: 'cursed', row: 0, col: 2, bottled: true });
    const next = play(state, seat, { type: 'hire', adventurerId: 'filler', row: 1, col: 0 });
    expect(next.seats[seat].guild.map((p) => p.stored)).toEqual([2, 1, undefined, undefined]);
    expect(next.seats.map((s) => s.silver)).toEqual([15, 15]);
    expect(next.seats[1 - seat].guild).toEqual([]);
  });

  it('fills the Treasury that has the ability itself', () => {
    const self: AdventurerDef = { ...chest('self', 5, undefined, [{ to: 'self', fill: 2 }]), market: 'daylight' };
    const { state, seat } = tableWith([self, ...cards('daylight', 2)]);
    expect(play(state, seat, { type: 'hire', adventurerId: 'self', row: 1, col: 1 }).seats[seat].guild[0].stored).toBe(2);
  });

  it('cannot spend stored Silver on a hire', () => {
    const { state, seat } = tableWith([{ id: 'd-3', market: 'daylight', cost: 3 }, ...cards('daylight', 2)], [chest('full', 5), ...cards('moonlit', 3)]);
    state.seats[seat].guild.push({ adventurerId: 'full', row: 0, col: 0, stored: 5 });
    state.seats[seat].silver = 2;
    expect(hires(state, seat).some((a) => a.adventurerId === 'd-3')).toBe(false);
  });

  it('scores each Treasury its own points per stored Silver, default 1', () => {
    const [score] = scoresOf([[chest('rich', 4, 2), 3], [chest('plain', 4), 1]], 0);
    expect(score.adventurers).toEqual([
      { adventurerId: 'rich', points: 6, treasurySilver: 3 },
      { adventurerId: 'plain', points: 1, treasurySilver: 1 },
    ]);
  });

  it('puts leftover Silver only in the room that is left, best points per Silver first', () => {
    // plain has room for 3, rich for 1: 3 Silver go 1 to rich, then 2 to plain.
    const [score] = scoresOf([[chest('plain', 4), 1], [chest('rich', 4, 2), 3]], 3);
    expect(score.adventurers).toEqual([
      { adventurerId: 'plain', points: 3, treasurySilver: 3 },
      { adventurerId: 'rich', points: 8, treasurySilver: 4 },
    ]);
    expect(score).toMatchObject({ total: 11, silver: 3 });
  });

  it('breaks ties on Silver in hand, not on Silver an ability stored', () => {
    const scores = scoresOf([[chest('c', 9), 3]], 1, { charms: 4, silver: 2 });
    expect(scores.map((s) => [s.total, s.silver, s.winner])).toEqual([
      [4, 1, false],
      [4, 2, true],
    ]);
  });

  it('previews a fill through the projected score, not as Silver gained', () => {
    const { state, seat } = tableWith([filler, ...cards('daylight', 2)], [chest('rich', 4, 2), ...cards('moonlit', 3)]);
    state.seats[seat].guild.push({ adventurerId: 'rich', row: 0, col: 0 });
    state.seats[seat].silver = 0;
    // 2 Silver land on a 2-point Treasury: +4.
    expect(previewPlacement(state, seat, { type: 'hire', adventurerId: 'filler', row: 0, col: 1 })).toEqual({ silver: 0, charms: 0, projectedScore: 6, scoreChange: 4 });
  });
});

describe('counting cells, costs and Bottled curses', () => {
  const priced = (id: string, cost: number, extra: Partial<AdventurerDef> = {}): AdventurerDef => ({ id, market: 'moonlit', cost, ...extra });
  const gainer = (per: NonNullable<AdventurerDef['ability']>[number]['per']): AdventurerDef => ({ id: 'gainer', market: 'daylight', cost: 0, ability: [{ to: 'self', silver: 1, per }] });
  // The hiring Seat already holds a 0-cost card, a 5-cost card and a Bottled curse that would cost 0; the gainer costs 0.
  const silverAfter = (per: Parameters<typeof gainer>[0]) => {
    const { state, seat } = tableWith([gainer(per), ...cards('daylight', 2)], [priced('cheap', 0), priced('dear', 5), priced('curse', 0), ...cards('moonlit', 3)]);
    state.seats[seat].guild.push({ adventurerId: 'cheap', row: 0, col: 0 }, { adventurerId: 'dear', row: 0, col: 1 }, { adventurerId: 'curse', row: 0, col: 2, bottled: true });
    return play(state, seat, { type: 'hire', adventurerId: 'gainer', row: 1, col: 0 }).seats[seat].silver - 15;
  };

  it('gains per filled Guild cell, counting itself and Bottled curses, or per empty cell', () => {
    expect(silverAfter({ cells: 'filled' })).toBe(4);
    expect(silverAfter({ cells: 'empty' })).toBe(5);
  });

  it('gains per face-up adventurer by printed cost, counting itself but not Bottled curses', () => {
    expect(silverAfter({ costAtMost: 1 })).toBe(2);
    expect(silverAfter({ costAtLeast: 5 })).toBe(1);
  });

  const pointsFor = (scoring: AdventurerDef['scoring'], bottled: number) => {
    const defs = [priced('scorer', 5, { scoring }), priced('cheap', 1), priced('dear', 6), priced('curse-1', 0), priced('curse-2', 0)];
    const state = createGame({ seatCount: 1, adventurers: defs }, 1);
    state.seats[0].guild = defs.slice(0, 3 + bottled).map((d, i) => ({ adventurerId: d.id, row: Math.floor(i / 3), col: i % 3, ...(i >= 3 && { bottled: true as const }) }));
    return finalScores(state)[0].adventurers[0].points;
  };

  it('scores per adventurer by printed cost, counting itself but not Bottled curses', () => {
    expect(pointsFor({ type: 'per', points: 2, costAtLeast: 5 }, 2)).toBe(4);
    expect(pointsFor({ type: 'per', points: 2, costAtMost: 1 }, 2)).toBe(2);
  });

  it('scores per face-up adventurer with a discount, counting itself but not Bottled curses', () => {
    const disc = (id: string) => priced(id, 2, { discount: { market: 'moonlit', amount: 1 } });
    const defs = [{ ...disc('scorer'), scoring: { type: 'per', points: 2, discount: true } as const }, disc('other'), priced('plain', 2), disc('curse')];
    const state = createGame({ seatCount: 1, adventurers: defs }, 1);
    state.seats[0].guild = defs.map((d, i) => ({ adventurerId: d.id, row: 0, col: i, ...(i === 3 && { bottled: true as const }) }));
    expect(finalScores(state)[0].adventurers[0].points).toBe(4);
  });

  it('scores per Bottled curse', () => {
    expect(pointsFor({ type: 'per', points: 2, bottled: true }, 2)).toBe(4);
    expect(pointsFor({ type: 'per', points: 2, bottled: true }, 0)).toBe(0);
  });

  it('scores a flat bonus when the Guild has at least one Bottled curse', () => {
    expect(pointsFor({ type: 'cursed', points: 6 }, 0)).toBe(0);
    expect(pointsFor({ type: 'cursed', points: 6 }, 1)).toBe(6);
    expect(pointsFor({ type: 'cursed', points: 6 }, 2)).toBe(6);
  });
});

describe('a discount for both markets', () => {
  const defs: AdventurerDef[] = [
    { id: 'both', market: 'moonlit', cost: 2, discount: { market: 'both', amount: 1 } },
    { id: 'day-2', market: 'moonlit', cost: 0, discount: { market: 'daylight', amount: 2 } },
    { id: 'm', market: 'moonlit', cost: 3 },
    { id: 'd', market: 'daylight', cost: 3 },
    { id: 'd-2', market: 'daylight', cost: 2 },
  ];
  const guild = [{ adventurerId: 'both', row: 0, col: 0 }];

  it('lowers the cost of hires from either market', () => {
    expect([hireCost(defs, guild, 'm'), hireCost(defs, guild, 'd')]).toEqual([2, 2]);
  });

  it('stacks with other discounts, never below 0, and does not lower its own hire', () => {
    const two = [...guild, { adventurerId: 'day-2', row: 0, col: 1 }];
    expect([hireCost(defs, two, 'd'), hireCost(defs, two, 'd-2'), hireCost(defs, two, 'm')]).toEqual([0, 0, 2]);
    expect(hireCost(defs, [], 'both')).toBe(2);
  });
});
