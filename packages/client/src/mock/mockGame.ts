// Development helper for the clickable ?mock flow: a seeded bot for the Apprentice AI Seats.
// The rules are the real engine's; the bot only chooses among legalActions (which already carry a neighbor
// choice for abilities that name one), so it can never make an illegal move.
import { applyAction, legalActions, type Action, type GameState } from '@night-bazaar/engine';

// mulberry32: returns [value in [0,1), next state]
function nextRandom(rng: number): [number, number] {
  const next = (rng + 0x6d2b79f5) | 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

// Picks one of the given actions with the seeded generator.
export function pickBotAction(actions: Action[], rng: number): [Action, number] {
  const [r, next] = nextRandom(rng);
  return [actions[Math.floor(r * actions.length)], next];
}

// One bot step for the active Seat: a random legal action, applied by the engine. A Charm action does not end
// the turn, so the same Seat steps again. Returns null when the active Seat has no legal action.
export function botStep(game: GameState, rng: number): { game: GameState; rng: number } | null {
  const actions = legalActions(game, game.activeSeat);
  if (actions.length === 0) return null;
  const [action, next] = pickBotAction(actions, rng);
  const result = applyAction(game, game.activeSeat, action);
  return result.ok ? { game: result.state, rng: next } : null;
}
