import type { GameState, Market, Placement } from '@night-bazaar/engine';

export interface MarketView {
  faceUp: string[];
  deckCount: number;
  discard: string[];
}

export interface GameView {
  markets: Record<Market, MarketView>;
  moon: Market;
  seats: { guild: Placement[]; silver: number; charms: number }[];
  activeSeat: number;
  firstSeat: number;
  charmSpent: boolean;
  phase: GameState['phase'];
}

// shortcut: a Seat is open, closed or a human, ticket 10 adds the Apprentice and Veteran AI statuses
export type SeatStatus = 'open' | 'closed' | 'human';

/** Turn timer in seconds; 0 means off. */
export type TurnTimer = 0 | 60 | 120;
export const TURN_TIMERS: TurnTimer[] = [0, 60, 120];
export const MIN_SEATS_TO_START = 2;

export interface TableView {
  roomCode: string;
  /** Every Seat in the waiting room; once the game starts, only the filled Seats in game Seat order. */
  seats: { status: SeatStatus; name: string }[];
  you: number;
  host: number;
  turnTimer: TurnTimer;
  game: GameView | null;
}

// Builds the state a client may see: deck order and the random state stay on the server.
export function toGameView(state: GameState): GameView {
  const market = (m: Market): MarketView => ({
    faceUp: state.markets[m].faceUp,
    deckCount: state.markets[m].deck.length,
    discard: state.markets[m].discard,
  });
  return {
    markets: { moonlit: market('moonlit'), daylight: market('daylight') },
    moon: state.moon,
    seats: state.seats,
    activeSeat: state.activeSeat,
    firstSeat: state.firstSeat,
    charmSpent: state.charmSpent,
    phase: state.phase,
  };
}
