import { BOTTLED_CHARMS, BOTTLED_SILVER, MARKET_SIZE, MOONFALLS_PER_GAME, STARTING_CHARMS, STARTING_SILVER } from './data/rules.ts';

export type Market = 'moonlit' | 'daylight';

export type Suit = 'seers' | 'alchemists' | 'enchanters' | 'hunters' | 'mercenaries' | 'smiths';

// Which cards of a Guild something counts: a Suit, a market, a printed cost limit (not the discounted cost), a discount, or Bottled curses.
// A Bottled curse counts only as a Bottled curse.
export type Count = { suit: Suit } | { market: Market } | { bottled: true } | { costAtMost: number } | { costAtLeast: number } | { discount: true };

// One part of an adventurer's ability, applied right after placement: who gains, how much, and optionally per what.
export interface Effect {
  to: 'self' | 'neighbor' | 'opponents';
  silver?: number;
  charms?: number;
  // Silver from the supply put on every face-up Treasury in the gaining Seat's Guild; what does not fit is lost.
  fill?: number;
  // Counted in the hiring player's Guild after placement, so the placed adventurer counts itself. cells: the filled
  // cells of the 3×3 Guild (Bottled curses included) or the empty ones.
  per?: Count | { cells: 'filled' | 'empty' };
  // Counts `per` in the chosen neighbor's Guild instead of the hiring player's.
  of?: 'neighbor';
  // One side of an OR: applied only when the hire picks this side. An ability has both sides or neither.
  or?: 0 | 1;
}

export type Area = 'row' | 'column' | 'cross';

export type Position = 'top-row' | 'middle-row' | 'bottom-row' | 'left-column' | 'center-column' | 'right-column' | 'corner' | 'edge';

// Whether a cell of the finished 3×3 Guild, its row and column counted from the top left, is in a Position.
export function inPosition(position: Position, row: number, col: number): boolean {
  switch (position) {
    case 'top-row':
      return row === 0;
    case 'middle-row':
      return row === 1;
    case 'bottom-row':
      return row === 2;
    case 'left-column':
      return col === 0;
    case 'center-column':
      return col === 1;
    case 'right-column':
      return col === 2;
    case 'corner':
      return row !== 1 && col !== 1;
    case 'edge':
      return (row === 1) !== (col === 1);
  }
}

// An adventurer's end-game scoring condition, evaluated against its owner's Guild.
// per: points per counted card, in the Guild or in an area (its row, column or both: the Cross); it counts itself.
// distinct: points per distinct Suit, in the Guild or in an area. missing: points if the Suit is missing, or per missing Suit when none is given.
// sets: points per complete set of the listed Suits (a Suit listed twice is a pair). treasury: holds Silver up to its capacity, `points` each (1 when not given).
export type Scoring =
  | ({ type: 'per'; points: number; area?: Area } & Count)
  // cursed: points if the Guild has at least one Bottled curse.
  | { type: 'cursed'; points: number }
  // position: points if it sits in this Position of the finished Guild.
  | { type: 'position'; points: number; position: Position }
  | { type: 'distinct'; points: number; area?: Area }
  | { type: 'missing'; points: number; suit?: Suit }
  | { type: 'sets'; points: number; suits: Suit[] }
  | { type: 'treasury'; capacity: number; points?: number };

export interface AdventurerDef {
  id: string;
  market: Market;
  cost: number;
  suits?: Suit[];
  ability?: Effect[];
  scoring?: Scoring;
  // Lowers the cost of later hires from that market while this adventurer is in the Guild.
  discount?: { market: Market | 'both'; amount: number };
  // Moon icon: when hired face up, the Moon moves to this market.
  moon?: Market;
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
  // Silver an ability has put on this Treasury: locked there, it scores but cannot pay for a hire or break a tie.
  stored?: number;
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
  // The opening Seat: it opens every Round; the Seat before it ends the Round.
  firstSeat: number;
  // This Round's Moonfall: the Seat whose turn it follows; null when the Round has none or it has happened.
  moonfallAfter: number | null;
  // The same for each later Round, in order. Players must not see it: they learn a Moonfall at the start of its Round.
  moonfallSchedule: (number | null)[];
  // Whether the active seat has spent its one Charm this turn.
  charmSpent: boolean;
  phase: 'playing' | 'ended';
}

// Hire an adventurer (or take it as a Bottled curse) and place it in the Guild; this ends the turn.
// An ability that names one neighbor needs the choice of the Seat before or after the hiring player; an OR ability needs the side picked.
export type PlaceAction = { type: 'hire' | 'bottle'; adventurerId: string; row: number; col: number; neighbor?: 'before' | 'after'; choice?: 0 | 1 };
// Spend a Charm: move the Moon to the other market, or discard the Open market and reveal 3 new adventurers.
export type CharmAction = { type: 'moveMoon' | 'refreshMarket' };
export type Action = PlaceAction | CharmAction;

export const GUILD_SIZE = 3;

const MARKETS: Market[] = ['moonlit', 'daylight'];

// mulberry32: returns [value in [0,1), next rng state]
export function nextRandom(rng: number): [number, number] {
  const next = (rng + 0x6d2b79f5) | 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

function shuffle<T>(items: T[], rng: number): [T[], number] {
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
    markets[market] = { faceUp: deck.slice(0, MARKET_SIZE), deck: deck.slice(MARKET_SIZE), discard: [] };
  }
  let r: number;
  [r, rng] = nextRandom(rng);
  const firstSeat = Math.floor(r * config.seatCount);
  let schedule: (number | null)[];
  [schedule, rng] = moonfallSchedule(config.seatCount, firstSeat, rng);
  return {
    rng,
    adventurers: config.adventurers,
    markets,
    moon: 'daylight',
    seats: Array.from({ length: config.seatCount }, () => ({ guild: [], silver: STARTING_SILVER, charms: STARTING_CHARMS })),
    activeSeat: firstSeat,
    firstSeat,
    moonfallAfter: schedule[0],
    moonfallSchedule: schedule.slice(1),
    charmSpent: false,
    phase: 'playing',
  };
}

// For each Round, the Seat whose turn Moonfall follows, or null. The Seats that open a turn after Moonfall are drawn
// from a bag of all Seats that refills only when empty, so no Seat is that Seat again before every Seat has been.
// When the count is not a whole number of bags, one bag, picked at random, leaves the opening Seat out: it opens a
// turn after Moonfall once less than the others.
function moonfallSchedule(seatCount: number, firstSeat: number, rng: number): [(number | null)[], number] {
  const roundCount = GUILD_SIZE * GUILD_SIZE;
  const count = Math.min(MOONFALLS_PER_GAME[seatCount] ?? 0, roundCount);
  let rounds: number[];
  [rounds, rng] = shuffle(Array.from({ length: roundCount }, (_, i) => i), rng);
  rounds = rounds.slice(0, count).sort((a, b) => a - b);
  const seats = Array.from({ length: seatCount }, (_, i) => i);
  let r: number;
  [r, rng] = nextRandom(rng);
  const shortBag = count % seatCount === 0 ? -1 : Math.floor(r * Math.ceil(count / seatCount));
  const opens: number[] = [];
  for (let b = 0; opens.length < count; b++) {
    let bag: number[];
    [bag, rng] = shuffle(b === shortBag ? seats.filter((seat) => seat !== firstSeat) : seats, rng);
    opens.push(...bag);
  }
  opens.length = count;
  // The opening Seat opens its turn after a Moonfall that follows the last turn of the Round before. After the
  // game's last turn nobody would, so that draw trades Rounds with the one before it: another Seat from the same bag.
  const last = count - 1;
  if (last > 0 && rounds[last] === roundCount - 1 && opens[last] === firstSeat) [opens[last], opens[last - 1]] = [opens[last - 1], opens[last]];
  const schedule: (number | null)[] = Array(roundCount).fill(null);
  opens.forEach((seat, i) => (schedule[rounds[i]] = (seat - 1 + seatCount) % seatCount));
  return [schedule, rng];
}

// The Silver paid to hire an adventurer into this Guild: printed cost minus the Guild's discounts for its market.
export function hireCost(adventurers: AdventurerDef[], guild: Placement[], adventurerId: string): number {
  const adventurer = (id: string) => adventurers.find((a) => a.id === id)!;
  const { market, cost } = adventurer(adventurerId);
  const discount = guild
    .filter((p) => !p.bottled)
    .map((p) => adventurer(p.adventurerId).discount)
    .reduce((sum, d) => sum + (d && (d.market === market || d.market === 'both') ? d.amount : 0), 0);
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
      if (affordable) {
        const def = state.adventurers.find((a) => a.id === adventurerId)!;
        for (const neighbor of needsNeighbor(def) ? (['before', 'after'] as const) : [undefined])
          for (const choice of needsChoice(def) ? ([0, 1] as const) : [undefined])
            actions.push({ type: 'hire', adventurerId, row, col, ...(neighbor && { neighbor }), ...(choice !== undefined && { choice }) });
      }
      actions.push({ type: 'bottle', adventurerId, row, col });
    }
  }
  if (state.seats[seat].charms > 0 && !state.charmSpent) {
    if (state.markets[otherMarket(state.moon)].faceUp.length > 0) actions.push({ type: 'moveMoon' });
    actions.push({ type: 'refreshMarket' });
  }
  return actions;
}

export type RuleError = 'illegal-action';
export type ActionResult = { ok: true; state: GameState } | { ok: false; error: RuleError };

export const otherMarket = (market: Market): Market => (market === 'moonlit' ? 'daylight' : 'moonlit');

const actionKey = (a: Action) => ('adventurerId' in a ? `${a.type}:${a.adventurerId}:${a.row}:${a.col}:${a.neighbor}:${a.choice}` : a.type);

// Whether hiring this adventurer needs a neighbor chosen (one gains, or its Guild is counted), or one side of an OR picked.
export const needsNeighbor = (def: AdventurerDef) => def.ability?.some((e) => e.to === 'neighbor' || e.of === 'neighbor') ?? false;
export const needsChoice = (def: AdventurerDef) => def.ability?.some((e) => e.or !== undefined) ?? false;

// How many times one placement counts: a doubled Suit counts twice.
function counts(adventurers: AdventurerDef[], p: Placement, per: Count): number {
  if ('bottled' in per) return Number(!!p.bottled);
  if (p.bottled) return 0;
  const def = adventurers.find((a) => a.id === p.adventurerId)!;
  if ('suit' in per) return def.suits?.filter((s) => s === per.suit).length ?? 0;
  if ('market' in per) return Number(def.market === per.market);
  if ('discount' in per) return Number(!!def.discount);
  return Number('costAtMost' in per ? def.cost <= per.costAtMost : def.cost >= per.costAtLeast);
}

// Applies the just-placed adventurer's ability to the seats; counts come from the hiring player's Guild, or the chosen neighbor's.
function applyAbility(state: Pick<GameState, 'adventurers' | 'seats'>, seat: number, action: PlaceAction) {
  const n = state.seats.length;
  const neighbor = (seat + (action.neighbor === 'before' ? n - 1 : 1)) % n;
  for (const effect of state.adventurers.find((a) => a.id === action.adventurerId)!.ability ?? []) {
    if (effect.or !== undefined && effect.or !== action.choice) continue;
    const { guild } = state.seats[effect.of === 'neighbor' ? neighbor : seat];
    const per = effect.per;
    const counted = !per ? 1 : 'cells' in per ? guild.length : guild.reduce((n, p) => n + counts(state.adventurers, p, per), 0);
    const times = per && 'cells' in per && per.cells === 'empty' ? GUILD_SIZE * GUILD_SIZE - counted : counted;
    const targets =
      effect.to === 'self'
        ? [seat]
        : effect.to === 'neighbor'
          ? [neighbor]
          : state.seats.map((_, i) => i).filter((i) => i !== seat);
    for (const t of targets) {
      state.seats[t].silver += (effect.silver ?? 0) * times;
      state.seats[t].charms += (effect.charms ?? 0) * times;
      if (!effect.fill) continue;
      for (const p of state.seats[t].guild) {
        const scoring = p.bottled ? undefined : state.adventurers.find((a) => a.id === p.adventurerId)!.scoring;
        if (scoring?.type === 'treasury') p.stored = Math.min(scoring.capacity, (p.stored ?? 0) + effect.fill * times);
      }
    }
  }
}

// Reveals adventurers until the market shows 3, shuffling its discard pile into a new deck when the deck runs out.
function refill(state: GameState, market: Market) {
  const m = state.markets[market];
  while (m.faceUp.length < MARKET_SIZE) {
    if (m.deck.length === 0) {
      if (m.discard.length === 0) return;
      [m.deck, state.rng] = shuffle(m.discard, state.rng);
      m.discard = [];
    }
    m.faceUp.push(m.deck.shift()!);
  }
}

// Everything a placement changes for the Seats: pay and place the adventurer and apply its ability, or take the
// Bottled curse gain. applyAction and previewPlacement both run this, so a preview always matches the real result.
function place(state: Pick<GameState, 'adventurers' | 'seats'>, seat: number, action: PlaceAction) {
  const me = state.seats[seat];
  const placement: Placement = { adventurerId: action.adventurerId, row: action.row, col: action.col };
  if (action.type === 'bottle') {
    me.guild.push({ ...placement, bottled: true });
    me.silver += BOTTLED_SILVER;
    me.charms += BOTTLED_CHARMS;
  } else {
    me.silver -= hireCost(state.adventurers, me.guild, action.adventurerId);
    me.guild.push(placement);
    applyAbility(state, seat, action);
  }
}

export function applyAction(state: GameState, seat: number, requested: Action): ActionResult {
  // Run the matching legal action, never the requested object itself (it may come from a client).
  const action = legalActions(state, seat).find((legal) => actionKey(legal) === actionKey(requested));
  if (!action) return { ok: false, error: 'illegal-action' };
  const next = structuredClone(state);
  const me = next.seats[seat];
  if (!('adventurerId' in action)) {
    me.charms -= 1;
    next.charmSpent = true;
    if (action.type === 'moveMoon') next.moon = otherMarket(next.moon);
    else {
      const open = next.markets[next.moon];
      open.discard.push(...open.faceUp);
      open.faceUp = [];
      refill(next, next.moon);
    }
    return { ok: true, state: next };
  }
  const open = next.markets[next.moon];
  open.faceUp = open.faceUp.filter((id) => id !== action.adventurerId);
  place(next, seat, action);
  if (action.type === 'hire') next.moon = next.adventurers.find((a) => a.id === action.adventurerId)!.moon ?? next.moon;
  for (const market of MARKETS) refill(next, market);
  // A market that cannot reveal anything more is closed: the Moon stays at the other one for the rest of the game.
  if (next.markets[next.moon].faceUp.length === 0) next.moon = otherMarket(next.moon);
  else if (turnsUntilMoonfall(next) === 1) next.moon = otherMarket(next.moon); // Moonfall
  if (next.moonfallAfter === seat) next.moonfallAfter = null;
  next.activeSeat = (seat + 1) % next.seats.length;
  if (next.activeSeat === next.firstSeat) next.moonfallAfter = next.moonfallSchedule.shift() ?? null;
  next.charmSpent = false;
  if (next.seats.every((s) => s.guild.length === GUILD_SIZE * GUILD_SIZE)) next.phase = 'ended';
  return { ok: true, state: next };
}

// How many turns are left until this Round's Moonfall, the current one included; null when the Round has none left
// or a market has closed.
export function turnsUntilMoonfall(state: { markets: Record<Market, { faceUp: string[] }>; activeSeat: number; moonfallAfter: number | null; seats: unknown[] }): number | null {
  if (state.moonfallAfter === null || MARKETS.some((m) => state.markets[m].faceUp.length === 0)) return null;
  const n = state.seats.length;
  return ((state.moonfallAfter - state.activeSeat + n) % n) + 1;
}

export const SUITS: Suit[] = ['seers', 'alchemists', 'enchanters', 'hunters', 'mercenaries', 'smiths'];

export interface AdventurerScore {
  adventurerId: string;
  points: number;
  // Silver on this Treasury at game end: what abilities stored plus the leftover Silver put there.
  treasurySilver?: number;
}

export interface SeatScore {
  seat: number;
  total: number;
  adventurers: AdventurerScore[];
  // Charms left, 1 point each.
  charms: number;
  // Silver left at game end, the tie-break.
  silver: number;
  winner: boolean;
}

// Scores every seat: each adventurer against its owner's Guild, Silver stored on Treasuries, 1 point per Charm.
// Highest total wins; ties go to the most leftover Silver, then are shared.
export function finalScores(state: Pick<GameState, 'adventurers' | 'seats'>): SeatScore[] {
  const def = (id: string) => state.adventurers.find((a) => a.id === id)!;
  const scores = state.seats.map((seat, i): Omit<SeatScore, 'winner'> => {
    const faceUp = seat.guild.filter((p) => !p.bottled);
    const suitsOf = (p: Placement) => def(p.adventurerId).suits ?? [];
    const count = (suit: Suit, among = faceUp) => among.reduce((n, p) => n + suitsOf(p).filter((s) => s === suit).length, 0); // a doubled Suit counts twice
    const present = SUITS.filter((suit) => count(suit) > 0);
    const inArea = (p: Placement, area?: Area, among = faceUp) =>
      among.filter((q) => !area || (area !== 'column' && q.row === p.row) || (area !== 'row' && q.col === p.col));
    // Leftover Silver goes into the room left on the Treasuries, best points per Silver first.
    const treasuries = faceUp.flatMap((p) => {
      const scoring = def(p.adventurerId).scoring;
      return scoring?.type === 'treasury' ? [{ p, scoring, held: p.stored ?? 0 }] : [];
    });
    let silverLeft = seat.silver;
    for (const t of treasuries.toSorted((a, b) => (b.scoring.points ?? 1) - (a.scoring.points ?? 1))) {
      const added = Math.min(t.scoring.capacity - t.held, silverLeft);
      t.held += added;
      silverLeft -= added;
    }
    const adventurers = seat.guild.map((p): AdventurerScore => {
      const scoring = p.bottled ? undefined : def(p.adventurerId).scoring;
      if (!scoring) return { adventurerId: p.adventurerId, points: 0 };
      switch (scoring.type) {
        case 'per': {
          const among = inArea(p, scoring.area, seat.guild); // the whole Guild: counts() keeps Bottled curses out unless they are what is counted
          return { adventurerId: p.adventurerId, points: scoring.points * among.reduce((n, q) => n + counts(state.adventurers, q, scoring), 0) };
        }
        case 'cursed':
          return { adventurerId: p.adventurerId, points: seat.guild.some((q) => q.bottled) ? scoring.points : 0 };
        case 'position': {
          // Every 3×3 window the Guild can still become must give the Position; a finished Guild has just one.
          const starts = (values: number[]) => [0, 1, 2].map((i) => Math.min(...values) - i).filter((start) => Math.max(...values) - start < GUILD_SIZE);
          const certain = starts(seat.guild.map((q) => q.row)).every((top) =>
            starts(seat.guild.map((q) => q.col)).every((left) => inPosition(scoring.position, p.row - top, p.col - left)),
          );
          return { adventurerId: p.adventurerId, points: certain ? scoring.points : 0 };
        }
        case 'distinct': {
          const among = inArea(p, scoring.area);
          return { adventurerId: p.adventurerId, points: scoring.points * SUITS.filter((suit) => count(suit, among) > 0).length };
        }
        case 'missing': {
          const missing = scoring.suit ? Number(!present.includes(scoring.suit)) : SUITS.length - present.length;
          return { adventurerId: p.adventurerId, points: scoring.points * missing };
        }
        case 'sets': {
          const needed = new Map<Suit, number>();
          for (const suit of scoring.suits) needed.set(suit, (needed.get(suit) ?? 0) + 1);
          const sets = Math.min(...[...needed].map(([suit, n]) => Math.floor(count(suit) / n)));
          return { adventurerId: p.adventurerId, points: scoring.points * sets };
        }
        case 'treasury': {
          const { held } = treasuries.find((t) => t.p === p)!;
          return { adventurerId: p.adventurerId, points: held * (scoring.points ?? 1), treasurySilver: held };
        }
      }
    });
    const total = adventurers.reduce((sum, a) => sum + a.points, 0) + seat.charms;
    return { seat: i, total, adventurers, charms: seat.charms, silver: seat.silver };
  });
  const best = (key: (s: (typeof scores)[number]) => number, among: typeof scores) => among.filter((s) => key(s) === Math.max(...among.map(key)));
  const winners = best((s) => s.silver, best((s) => s.total, scores));
  return scores.map((s) => ({ ...s, winner: winners.includes(s) }));
}

// Every Seat's projected final score: its score if the game ended now.
export const projectedScores = (state: Pick<GameState, 'adventurers' | 'seats'>): number[] => finalScores(state).map((s) => s.total);

export interface PlacementPreview {
  // The immediate reward for the placing Seat: what the ability (or the Bottled curse) gives, the hire cost not included.
  silver: number;
  charms: number;
  // The Seat's projected final score after the placement, and how far that is from its projected score now.
  projectedScore: number;
  scoreChange: number;
}

// What a placement would give right now. It does not check that the action is legal; pass one from legalActions.
export function previewPlacement(state: Pick<GameState, 'adventurers' | 'seats'>, seat: number, action: PlaceAction): PlacementPreview {
  const before = state.seats[seat];
  const cost = action.type === 'hire' ? hireCost(state.adventurers, before.guild, action.adventurerId) : 0;
  const next = { adventurers: state.adventurers, seats: structuredClone(state.seats) };
  place(next, seat, action);
  const after = next.seats[seat];
  const projectedScore = projectedScores(next)[seat];
  return {
    silver: after.silver - before.silver + cost,
    charms: after.charms - before.charms,
    projectedScore,
    scoreChange: projectedScore - projectedScores(state)[seat],
  };
}
export { aiAction, type AiLevel } from './ai.ts';
export { ADVENTURERS } from './data/adventurers.ts';
