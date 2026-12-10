// The AI players: pure functions over the engine. Given a state and a Seat they return one action from legalActions.
import { applyAction, hireCost, legalActions, nextRandom, previewPlacement, projectedScores, type Action, type GameState, type PlaceAction } from './index.ts';

export type AiLevel = 'apprentice' | 'veteran';

interface Option {
  action: PlaceAction;
  // The Seat's projected final score after this placement, and the Silver it would have left.
  score: number;
  scoreChange: number;
  silver: number;
}

// Every placement the Seat may make right now, valued with the engine's projection helper.
function placements(state: GameState, seat: number): Option[] {
  return legalActions(state, seat)
    .filter((a): a is PlaceAction => 'adventurerId' in a)
    .map((action) => {
      const preview = previewPlacement(state, seat, action);
      const cost = action.type === 'hire' ? hireCost(state.adventurers, state.seats[seat].guild, action.adventurerId) : 0;
      return { action, score: preview.projectedScore, scoreChange: preview.scoreChange, silver: state.seats[seat].silver + preview.silver - cost };
    });
}

// Best projected final score; then a hire over a Bottled curse (a face-up adventurer can still gain points); then the most Silver left.
const rank = (o: Option) => [o.score, Number(o.action.type === 'hire'), o.silver];
const better = (a: Option, b: Option) => {
  const [x, y] = [rank(a), rank(b)];
  const i = x.findIndex((v, k) => v !== y[k]);
  return i >= 0 && x[i] > y[i];
};
const best = (options: Option[]) => options.reduce<Option | undefined>((top, o) => (!top || better(o, top) ? o : top), undefined);

// Veteran: the full turn with the best projected final score. It compares every placement in the Open market with
// every placement it could make after spending a Charm to move the Moon (the spent Charm costs its 1 point).
// It never refreshes the market: what would be revealed is hidden.
// When even its best placement leaves it behind the leading Seat's projected score, it blocks: every placement
// also counts a quarter of the points the leader's best placement would lose with that adventurer gone.
// A quarter keeps blocking cheap: at 1 for 1 the balance simulation lost 5 points per Seat and gained 65% more Bottled curses.
const BLOCK_WEIGHT = 0.25;
function veteranAction(state: GameState, seat: number): Action | null {
  const moved = applyAction(state, seat, { type: 'moveMoon' });
  const [stays, moves] = [placements(state, seat), moved.ok ? placements(moved.state, seat) : []];
  const scores = projectedScores(state);
  const leader = scores.reduce((top, s, i) => (i !== seat && (top < 0 || s > scores[top]) ? i : top), -1);
  const trailing = Math.max(...[...stays, ...moves].map((o) => o.score)) < scores[leader];
  // shortcut: the leader is valued on today's Open market only (no Moon move, no newly revealed adventurer,
  // no Seat playing in between); upgrade to a look-ahead if the Veteran blocks adventurers the leader never reaches.
  const blocking = (s: GameState, options: Option[]): Option[] => {
    if (!trailing) return options;
    const theirs = placements({ ...s, activeSeat: leader }, leader);
    const top = (os: Option[]) => Math.max(scores[leader], ...os.map((o) => o.score));
    return options.map((o) => ({ ...o, score: o.score + BLOCK_WEIGHT * (top(theirs) - top(theirs.filter((t) => t.action.adventurerId !== o.action.adventurerId))) }));
  };
  const stay = best(blocking(state, stays));
  const move = moved.ok ? best(blocking(moved.state, moves)) : undefined;
  if (move && (!stay || better(move, stay))) return { type: 'moveMoon' };
  return stay?.action ?? legalActions(state, seat)[0] ?? null;
}

// Apprentice: a random placement, avoiding obvious blunders: it never spends a Charm for nothing,
// and never lowers its own projected score while another placement would not.
function apprenticeAction(state: GameState, seat: number): Action | null {
  const options = placements(state, seat);
  if (options.length === 0) return legalActions(state, seat)[0] ?? null;
  const safe = options.filter((o) => o.scoreChange >= 0);
  const pool = safe.length ? safe : options;
  // Seeded by the game: the same state always gives the same move, and the state's own random source is not advanced.
  const placed = state.seats.reduce((n, s) => n + s.guild.length, 0);
  const [r] = nextRandom(state.rng ^ Math.imul(placed + 1, 0x9e3779b9));
  return pool[Math.floor(r * pool.length)].action;
}

// The action an AI of this level takes for the Seat; null when the Seat has no legal action (not its turn, or the game has ended).
export const aiAction = (level: AiLevel, state: GameState, seat: number): Action | null =>
  level === 'veteran' ? veteranAction(state, seat) : apprenticeAction(state, seat);
