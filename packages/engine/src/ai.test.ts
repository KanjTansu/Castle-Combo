import { describe, expect, it } from 'vitest';
import { aiAction, applyAction, createGame, finalScores, legalActions, type AdventurerDef, type AiLevel, type GameState, type PlaceAction, type Suit } from './index.ts';

const SUITS: Suit[] = ['seers', 'alchemists', 'enchanters', 'hunters', 'mercenaries', 'smiths'];
const plain = (market: 'moonlit' | 'daylight', n: number): AdventurerDef[] => Array.from({ length: n }, (_, i) => ({ id: `${market}-${i + 1}`, market, cost: 0 }));

// A varied hand-written set: every cost, Suit, ability target and scoring family appears, in both markets.
const variedSet: AdventurerDef[] = (['moonlit', 'daylight'] as const).flatMap((market) =>
  Array.from({ length: 30 }, (_, i): AdventurerDef => {
    const suit = SUITS[i % 6];
    const scorings: AdventurerDef['scoring'][] = [
      { type: 'per', points: 2, suit },
      { type: 'distinct', points: 1, area: 'cross' },
      { type: 'distinct', points: 1 },
      { type: 'missing', points: 3, suit: SUITS[(i + 3) % 6] },
      { type: 'sets', points: 4, suits: [suit, SUITS[(i + 1) % 6]] },
      { type: 'treasury', capacity: 5 },
      undefined,
    ];
    const abilities: AdventurerDef['ability'][] = [
      [{ to: 'self', silver: 2 }],
      [{ to: 'neighbor', silver: 1 }, { to: 'self', charms: 1 }],
      [{ to: 'opponents', silver: 1 }, { to: 'self', silver: 1, per: { suit } }],
      [{ to: 'self', silver: 1, per: { suit }, of: 'neighbor' }],
      [{ to: 'self', silver: 1, per: { suit }, of: 'neighbor', or: 0 }, { to: 'self', charms: 1, per: { market }, of: 'neighbor', or: 1 }],
      undefined,
    ];
    return {
      id: `${market}-${i}`,
      market,
      cost: i % 8,
      suits: i % 5 === 0 ? [suit, SUITS[(i + 2) % 6]] : [suit],
      scoring: scorings[i % scorings.length],
      ability: abilities[i % abilities.length],
      ...(i % 9 === 0 && { moon: i % 2 ? ('moonlit' as const) : ('daylight' as const) }),
      ...(i % 7 === 0 && { discount: { market, amount: 1 } }),
    };
  }),
);

const turn = (state: GameState, seat: number, level: AiLevel) => {
  const action = aiAction(level, state, seat)!;
  expect(legalActions(state, seat)).toContainEqual(action);
  const result = applyAction(state, seat, action);
  if (!result.ok) throw new Error(result.error);
  return { action, state: result.state };
};

describe('AI', () => {
  it('plays only legal actions, and a game with only AI Seats always reaches valid final scores', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const seatCount = 2 + (seed % 4);
      const levels: AiLevel[] = Array.from({ length: seatCount }, (_, i) => ((i + seed) % 2 ? 'veteran' : 'apprentice'));
      let state = createGame({ seatCount, adventurers: variedSet }, seed);
      for (let steps = 0; state.phase === 'playing'; steps++) {
        expect(steps).toBeLessThan(seatCount * 9 * 2 + 1); // at most one Charm action before each placement
        state = turn(state, state.activeSeat, levels[state.activeSeat]).state;
      }
      const scores = finalScores(state);
      expect(state.seats.map((s) => s.guild.length)).toEqual(Array(seatCount).fill(9));
      expect(scores.every((s) => Number.isInteger(s.total) && s.total >= 0)).toBe(true);
      expect(scores.some((s) => s.winner)).toBe(true);
    }
  }, 30_000); // many whole games: about 6s on a busy machine, past the 5s default

  it('gives no action to a Seat that is not active or once the game has ended', () => {
    const state = createGame({ seatCount: 2, adventurers: variedSet }, 3);
    expect(aiAction('veteran', state, 1 - state.activeSeat)).toBeNull();
    expect(aiAction('apprentice', { ...state, phase: 'ended' }, state.activeSeat)).toBeNull();
  });

  it('Veteran takes the placement with the clearly best projected final score', () => {
    const star: AdventurerDef = { id: 'star', market: 'daylight', cost: 3, suits: ['hunters'], scoring: { type: 'per', points: 4, suit: 'hunters' } };
    const hunter: AdventurerDef = { id: 'hunter', market: 'moonlit', cost: 0, suits: ['hunters'], scoring: { type: 'per', points: 1, suit: 'hunters', area: 'row' } };
    const state = createGame({ seatCount: 2, adventurers: [star, ...plain('daylight', 2), hunter, ...plain('moonlit', 3)] }, 5);
    const seat = state.activeSeat;
    state.seats[seat].guild.push({ adventurerId: 'hunter', row: 0, col: 0 });
    // The star scores 8 with the Hunter already there, and 1 more for the Hunter when it shares its row; a Bottled curse is worth 2.
    expect(aiAction('veteran', state, seat)).toMatchObject({ type: 'hire', adventurerId: 'star', row: 0 }); // either side of the Hunter
  });

  it('Veteran spends a Charm to move the Moon when the other market holds the better hire, then hires it', () => {
    const jackpot: AdventurerDef = { id: 'jackpot', market: 'moonlit', cost: 0, scoring: { type: 'per', points: 9, market: 'moonlit' } };
    const state = createGame({ seatCount: 2, adventurers: [jackpot, ...plain('moonlit', 2), ...plain('daylight', 6)] }, 5);
    const seat = state.activeSeat;
    const moved = turn(state, seat, 'veteran');
    expect(moved.action).toEqual({ type: 'moveMoon' });
    expect(turn(moved.state, seat, 'veteran').action).toMatchObject({ type: 'hire', adventurerId: 'jackpot' });
  });

  it('Veteran keeps its Charm when the other market is no better', () => {
    const state = createGame({ seatCount: 2, adventurers: [...plain('moonlit', 3), ...plain('daylight', 6)] }, 5);
    expect(aiAction('veteran', state, state.activeSeat)!.type).not.toBe('moveMoon');
  });

  // The leading Seat holds 3 Seers: the prize is worth 15 to it and nothing to the Veteran, whose own best hire is the modest one.
  const blockingPosition = (modestPoints = 4) => {
    const prize: AdventurerDef = { id: 'prize', market: 'daylight', cost: 0, scoring: { type: 'per', points: 5, suit: 'seers' } };
    const modest: AdventurerDef = { id: 'modest', market: 'daylight', cost: 0, scoring: { type: 'per', points: modestPoints, market: 'daylight' } };
    const seers = [1, 2, 3].map((n): AdventurerDef => ({ id: `seer-${n}`, market: 'moonlit', cost: 0, suits: ['seers'], scoring: { type: 'per', points: 1, suit: 'seers' } }));
    const bank: AdventurerDef = { id: 'bank', market: 'moonlit', cost: 0, scoring: { type: 'missing', points: 30, suit: 'hunters' } };
    const state = createGame({ seatCount: 2, adventurers: [prize, modest, ...plain('daylight', 1), ...seers, bank, ...plain('moonlit', 3)] }, 5);
    const seat = state.activeSeat;
    state.seats[seat].charms = 0; // no Moon move: only the Daylight Stalls matter
    state.seats[1 - seat].guild.push(...seers.map((s, col) => ({ adventurerId: s.id, row: 0, col })));
    return { state, seat };
  };

  it('Veteran that trails the leading Seat takes the adventurer the leader gains most from, over a small gain of its own', () => {
    const { state, seat } = blockingPosition();
    expect(aiAction('veteran', state, seat)).toMatchObject({ adventurerId: 'prize' });
  });

  it('Veteran that trails keeps its own placement when it gains more than a quarter of what the leader would lose', () => {
    const { state, seat } = blockingPosition(6); // a quarter of the leader's 15 is 3.75, plus the 2 Charms of a Bottled curse
    expect(aiAction('veteran', state, seat)).toMatchObject({ type: 'hire', adventurerId: 'modest' });
  });

  it('Veteran that is not trailing ignores the leader and takes its own best placement', () => {
    const { state, seat } = blockingPosition();
    state.seats[seat].guild.push({ adventurerId: 'bank', row: 0, col: 0 }); // 30 points: well ahead
    expect(aiAction('veteran', state, seat)).toMatchObject({ type: 'hire', adventurerId: 'modest' });
  });

  it('Apprentice varies its moves but never spends a Charm for nothing or lowers its own projected score when it need not', () => {
    const guard: AdventurerDef = { id: 'guard', market: 'moonlit', cost: 0, scoring: { type: 'missing', points: 5, suit: 'seers' } };
    const seer: AdventurerDef = { id: 'seer', market: 'daylight', cost: 0, suits: ['seers'] };
    const chosen = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const state = createGame({ seatCount: 2, adventurers: [seer, ...plain('daylight', 2), guard, ...plain('moonlit', 3)] }, seed);
      const seat = state.activeSeat;
      state.seats[seat].guild.push({ adventurerId: 'guard', row: 0, col: 0 });
      const action = aiAction('apprentice', state, seat) as PlaceAction;
      expect(legalActions(state, seat)).toContainEqual(action);
      expect(['hire', 'bottle']).toContain(action.type);
      // Hiring the Seer face up would throw away the guard's 5 points.
      expect(action).not.toMatchObject({ type: 'hire', adventurerId: 'seer' });
      chosen.add(`${action.type}:${action.adventurerId}:${action.row}:${action.col}`);
      expect(aiAction('apprentice', state, seat)).toEqual(action);
    }
    expect(chosen.size).toBeGreaterThan(3);
  });
});
