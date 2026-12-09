import { BOTTLED_CHARMS, BOTTLED_SILVER, STARTING_CHARMS, STARTING_SILVER } from './data/rules.ts';

export type Market = 'moonlit' | 'daylight';

export interface AdventurerDef {
  id: string;
  market: Market;
  cost: number;
  // Lowers the cost of later hires from that market while this adventurer is in the Guild.
  discount?: { market: Market; amount: number };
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
  // A Bottled curse: face down, with no ability, suit, discount or points.
  bottled?: true;
}

export interface SeatState {
  guild: Placement[];
  silver: number;
  charms: number;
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

export type Action = { type: 'hire' | 'bottle'; adventurerId: string; row: number; col: number };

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
    seats: Array.from({ length: config.seatCount }, () => ({ guild: [], silver: STARTING_SILVER, charms: STARTING_CHARMS })),
    activeSeat: Math.floor(r * config.seatCount),
    phase: 'playing',
  };
}

// The Silver paid to hire an adventurer into this Guild: printed cost minus the Guild's discounts for its market.
export function hireCost(adventurers: AdventurerDef[], guild: Placement[], adventurerId: string): number {
  const adventurer = (id: string) => adventurers.find((a) => a.id === id)!;
  const { market, cost } = adventurer(adventurerId);
  const discount = guild
    .filter((p) => !p.bottled)
    .map((p) => adventurer(p.adventurerId).discount)
    .reduce((sum, d) => sum + (d?.market === market ? d.amount : 0), 0);
  return Math.max(0, cost - discount);
}

// Where the next adventurer may go: anywhere in the starting 3×3 window for the first one, then orthogonally
// next to the Guild, as long as the Guild stays at most 3 wide and 3 tall (it may grow in any direction).
export function legalSpots(guild: Placement[]): { row: number; col: number }[] {
  if (guild.length === 0)
    return Array.from({ length: GUILD_SIZE * GUILD_SIZE }, (_, i) => ({ row: Math.floor(i / GUILD_SIZE), col: i % GUILD_SIZE }));
  const taken = new Set(guild.map((p) => `${p.row},${p.col}`));
  const fits = (values: number[]) => Math.max(...values) - Math.min(...values) < GUILD_SIZE;
  const spots = new Map<string, { row: number; col: number }>();
  for (const p of guild)
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const spot = { row: p.row + dr, col: p.col + dc };
      const key = `${spot.row},${spot.col}`;
      if (taken.has(key) || !fits([...guild.map((g) => g.row), spot.row]) || !fits([...guild.map((g) => g.col), spot.col])) continue;
      spots.set(key, spot);
    }
  return [...spots.values()];
}

export function legalActions(state: GameState, seat: number): Action[] {
  if (state.phase !== 'playing' || seat !== state.activeSeat) return [];
  const { guild, silver } = state.seats[seat];
  const actions: Action[] = [];
  for (const adventurerId of state.markets[state.moon].faceUp) {
    const affordable = hireCost(state.adventurers, guild, adventurerId) <= silver;
    for (const { row, col } of legalSpots(guild)) {
      if (affordable) actions.push({ type: 'hire', adventurerId, row, col });
      actions.push({ type: 'bottle', adventurerId, row, col });
    }
  }
  return actions;
}

export type RuleError = 'illegal-action';
export type ActionResult = { ok: true; state: GameState } | { ok: false; error: RuleError };

const sameAction = (a: Action, b: Action) =>
  a.type === b.type && a.adventurerId === b.adventurerId && a.row === b.row && a.col === b.col;

export function applyAction(state: GameState, seat: number, action: Action): ActionResult {
  if (!legalActions(state, seat).some((legal) => sameAction(legal, action))) return { ok: false, error: 'illegal-action' };
  const next = structuredClone(state);
  const me = next.seats[seat];
  const open = next.markets[next.moon];
  open.faceUp = open.faceUp.filter((id) => id !== action.adventurerId);
  const placement: Placement = { adventurerId: action.adventurerId, row: action.row, col: action.col };
  if (action.type === 'bottle') {
    me.guild.push({ ...placement, bottled: true });
    me.silver += BOTTLED_SILVER;
    me.charms += BOTTLED_CHARMS;
  } else {
    me.silver -= hireCost(state.adventurers, me.guild, action.adventurerId);
    me.guild.push(placement);
  }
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
