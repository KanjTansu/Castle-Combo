// MOCK ONLY, NOT THE GAME RULES. Development helper for the clickable ?mock flow.
// The real engine still lacks Silver (ticket 02), Charms, the Moon and markets (ticket 04), Moonfall (ticket 05),
// abilities (ticket 06) and scoring (ticket 07). Everything below stands in for them with sample behaviour so a
// person can play a whole game alone; each ticket replaces its part with real engine rules. Hiring, placing,
// turn order and game end still come from the real engine (createGame, applyAction, legalActions).
import { ADVENTURERS, applyAction, createGame, legalActions, type Action, type GameState, type Placement } from '@night-bazaar/engine';
import type { CardInfo } from '../cardInfo.ts';
import { previewInfoOf, previewSuitsOf } from '../preview/fixture.ts';
import { SUITS, type Suit } from '../suits.ts';

export const START_SILVER = 15;
export const START_CHARMS = 2;

export interface MockCatalog {
  suitsOf: (id: string) => Suit[] | undefined;
  infoOf: (id: string) => CardInfo | undefined;
}

export const previewCatalog: MockCatalog = { suitsOf: previewSuitsOf, infoOf: previewInfoOf };

export interface MockState {
  game: GameState;
  silver: number[];
  charms: number[];
  /** hires made so far; a Round is one hire per Seat */
  hires: number;
  /** state of the seeded generator used by Apprentice AI Seats */
  botRng: number;
}

// mulberry32: returns [value in [0,1), next state]
function nextRandom(rng: number): [number, number] {
  const next = (rng + 0x6d2b79f5) | 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

export function createMockGame(seatCount: number, seed: number): MockState {
  return {
    game: createGame({ seatCount, adventurers: ADVENTURERS }, seed),
    silver: Array.from({ length: seatCount }, () => START_SILVER),
    charms: Array.from({ length: seatCount }, () => START_CHARMS),
    hires: 0,
    botRng: (seed ^ 0x9e3779b9) | 0,
  };
}

const otherMarket = (m: GameState['moon']): GameState['moon'] => (m === 'moonlit' ? 'daylight' : 'moonlit');

// Hires through the real engine, then layers the mock Silver, abilities and Moon on a copy of the state.
export function mockHire(state: MockState, seat: number, action: Action, cat: MockCatalog = previewCatalog): { ok: true; state: MockState } | { ok: false; error: 'illegal-action' } {
  const res = applyAction(state.game, seat, action);
  if (!res.ok) return res;
  const game = res.state; // the engine returns a fresh copy
  const silver = [...state.silver];
  const charms = [...state.charms];
  const gain = (target: number, resource: 'silver' | 'charm', amount: number) => {
    if (resource === 'silver') silver[target] += amount;
    else charms[target] += amount;
  };

  const def = game.adventurers.find((a) => a.id === action.adventurerId);
  silver[seat] = Math.max(0, silver[seat] - (def?.cost ?? 0));

  const ability = cat.infoOf(action.adventurerId)?.ability;
  if (ability?.kind === 'gain') gain(seat, ability.resource, ability.amount);
  else if (ability?.kind === 'gainPerSuit') {
    const count = game.seats[seat].guild.filter((p) => cat.suitsOf(p.adventurerId)?.includes(ability.suit)).length;
    gain(seat, ability.resource, ability.amount * count);
  } else if (ability?.kind === 'opponentsGain') {
    for (let s = 0; s < game.seats.length; s++) if (s !== seat) gain(s, ability.resource, ability.amount);
  }

  const hires = state.hires + 1;
  if (game.phase === 'playing') {
    if (hires % game.seats.length === 0) game.moon = otherMarket(game.moon);
    if (game.markets[game.moon].faceUp.length === 0 && game.markets[otherMarket(game.moon)].faceUp.length > 0) game.moon = otherMarket(game.moon);
  }
  return { ok: true, state: { ...state, game, silver, charms, hires } };
}

// Picks one of the given actions with the seeded generator.
export function pickBotAction(actions: Action[], rng: number): [Action, number] {
  const [r, next] = nextRandom(rng);
  return [actions[Math.floor(r * actions.length)], next];
}

// One Apprentice AI turn: a random legal action. Returns null when the active Seat has no legal action.
export function botStep(state: MockState, cat: MockCatalog = previewCatalog): MockState | null {
  const seat = state.game.activeSeat;
  const actions = legalActions(state.game, seat);
  if (actions.length === 0) return null;
  const [action, botRng] = pickBotAction(actions, state.botRng);
  const res = mockHire(state, seat, action, cat);
  return res.ok ? { ...res.state, botRng } : null;
}

export interface CardScore {
  adventurerId: string;
  points: number;
}

export interface SeatResult {
  seat: number;
  total: number;
  cards: CardScore[];
  charmPoints: number;
}

// Sample scoring of one Guild: per adventurer, plus 1 point per Charm.
export function scoreSeat(guild: Placement[], silver: number, charms: number, cat: MockCatalog = previewCatalog): Omit<SeatResult, 'seat'> {
  const suitsOf = (p: Placement) => cat.suitsOf(p.adventurerId) ?? [];
  const distinct = new Set(guild.flatMap(suitsOf)).size;
  let leftover = silver;
  const cards = guild.map((p): CardScore => {
    const scoring = cat.infoOf(p.adventurerId)?.scoring;
    let points = 0;
    if (scoring?.kind === 'perSuit') {
      const inScope = guild.filter((q) =>
        scoring.scope === 'guild' ? true : scoring.scope === 'row' ? q.row === p.row : scoring.scope === 'column' ? q.col === p.col : q.row === p.row || q.col === p.col,
      );
      points = scoring.points * inScope.filter((q) => suitsOf(q).includes(scoring.suit)).length;
    } else if (scoring?.kind === 'perDistinctSuit') points = scoring.points * distinct;
    else if (scoring?.kind === 'perMissingSuit') points = scoring.points * (SUITS.length - distinct);
    else if (scoring?.kind === 'ifSuitMissing') points = guild.some((q) => suitsOf(q).includes(scoring.suit)) ? 0 : scoring.points;
    else if (scoring?.kind === 'vial') {
      const stored = Math.min(scoring.capacity, leftover);
      leftover -= stored;
      points = stored * scoring.pointsPerSilver;
    }
    return { adventurerId: p.adventurerId, points };
  });
  const charmPoints = charms;
  return { total: cards.reduce((sum, c) => sum + c.points, 0) + charmPoints, cards, charmPoints };
}

export function mockScores(state: MockState, cat: MockCatalog = previewCatalog): SeatResult[] {
  return state.game.seats.map((s, seat) => ({ seat, ...scoreSeat(s.guild, state.silver[seat], state.charms[seat], cat) }));
}
