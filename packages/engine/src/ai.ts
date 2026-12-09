// The AI players: pure functions over the engine. Given a state and a Seat they return one action from legalActions.
import { applyAction, hireCost, legalActions, nextRandom, previewPlacement, type Action, type GameState, type PlaceAction } from './index.ts';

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
function veteranAction(state: GameState, seat: number): Action | null {
  const stay = best(placements(state, seat));
  const moved = applyAction(state, seat, { type: 'moveMoon' });
  const move = moved.ok ? best(placements(moved.state, seat)) : undefined;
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
