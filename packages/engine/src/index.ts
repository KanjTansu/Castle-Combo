export type Market = 'moonlit' | 'daylight';

export interface AdventurerDef {
  id: string;
  market: Market;
  cost: number;
}

export interface GameConfig {
  seatCount: number;
  adventurers: AdventurerDef[];
}

export interface MarketState {
  deck: string[];
  faceUp: string[];
  discard: string[];
}

export interface Placement {
  adventurerId: string;
  row: number;
  col: number;
}

export interface SeatState {
  guild: Placement[];
}

export interface GameState {
  rng: number;
  adventurers: AdventurerDef[];
  markets: Record<Market, MarketState>;
  moon: Market;
  seats: SeatState[];
  activeSeat: number;
  phase: 'playing' | 'ended';
}

export type Action = { type: 'hire'; adventurerId: string; row: number; col: number };

export const GUILD_SIZE = 3;

const MARKETS: Market[] = ['moonlit', 'daylight'];

// mulberry32: returns [value in [0,1), next rng state]
function nextRandom(rng: number): [number, number] {
  const next = (rng + 0x6d2b79f5) | 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

function shuffle(items: string[], rng: number): [string[], number] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    let r: number;
    [r, rng] = nextRandom(rng);
    const j = Math.floor(r * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return [out, rng];
}

export function createGame(config: GameConfig, seed: number): GameState {
  let rng = seed | 0;
  const markets = {} as Record<Market, MarketState>;
  for (const market of MARKETS) {
    let deck: string[];
    [deck, rng] = shuffle(config.adventurers.filter((a) => a.market === market).map((a) => a.id), rng);
    markets[market] = { faceUp: deck.slice(0, 3), deck: deck.slice(3), discard: [] };
  }
  let r: number;
  [r, rng] = nextRandom(rng);
  return {
    rng,
    adventurers: config.adventurers,
    markets,
    moon: 'daylight',
    seats: Array.from({ length: config.seatCount }, () => ({ guild: [] })),
    activeSeat: Math.floor(r * config.seatCount),
    phase: 'playing',
  };
}

export function legalActions(state: GameState, seat: number): Action[] {
  if (state.phase !== 'playing' || seat !== state.activeSeat) return [];
  const { guild } = state.seats[seat];
  const actions: Action[] = [];
  for (const adventurerId of state.markets[state.moon].faceUp)
    for (let row = 0; row < GUILD_SIZE; row++)
      for (let col = 0; col < GUILD_SIZE; col++)
        if (!guild.some((p) => p.row === row && p.col === col)) actions.push({ type: 'hire', adventurerId, row, col });
  return actions;
}

export type RuleError = 'illegal-action';
export type ActionResult = { ok: true; state: GameState } | { ok: false; error: RuleError };

const sameAction = (a: Action, b: Action) =>
  a.type === b.type && a.adventurerId === b.adventurerId && a.row === b.row && a.col === b.col;

export function applyAction(state: GameState, seat: number, action: Action): ActionResult {
  if (!legalActions(state, seat).some((legal) => sameAction(legal, action))) return { ok: false, error: 'illegal-action' };
  const next = structuredClone(state);
  const open = next.markets[next.moon];
  open.faceUp = open.faceUp.filter((id) => id !== action.adventurerId);
  next.seats[seat].guild.push({ adventurerId: action.adventurerId, row: action.row, col: action.col });
  // shortcut: refill stops when the deck is empty, ticket 04 adds the reshuffle and market closing
  for (const market of MARKETS) {
    const m = next.markets[market];
    while (m.faceUp.length < 3 && m.deck.length > 0) m.faceUp.push(m.deck.shift()!);
  }
  next.activeSeat = (seat + 1) % next.seats.length;
  if (next.seats.every((s) => s.guild.length === GUILD_SIZE * GUILD_SIZE)) next.phase = 'ended';
  return { ok: true, state: next };
}

export interface SeatScore {
  seat: number;
  total: number;
}

// shortcut: every seat scores 0 until ticket 07 adds scoring
export function finalScores(state: GameState): SeatScore[] {
  return state.seats.map((_, seat) => ({ seat, total: 0 }));
}
export { ADVENTURERS } from './data/adventurers.ts';
