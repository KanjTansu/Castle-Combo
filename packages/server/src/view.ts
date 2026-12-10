import type { AiLevel, GameState, Market, Placement } from '@night-bazaar/engine';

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
  /** This Round's Moonfall only: the Seat whose turn it follows, or null. */
  moonfallAfter: number | null;
  charmSpent: boolean;
  phase: GameState['phase'];
}

// A Seat is open for a player to join, closed, taken by a human, or filled by an AI of that level.
export type SeatStatus = 'open' | 'closed' | 'human' | AiLevel;
/** What the Host may set a Seat without a human to. */
export const SEAT_SETTINGS: Exclude<SeatStatus, 'human'>[] = ['open', 'closed', 'apprentice', 'veteran'];
// How many default AI names the client's language file holds; an AI Seat gets one of them by number.
export const AI_NAME_COUNT = 10;
export const isAi = (status: SeatStatus): status is AiLevel => status === 'apprentice' || status === 'veteran';
/** A Seat that will play: a human or an AI. */
export const isFilled = (status: SeatStatus) => status === 'human' || isAi(status);

/** Turn timer in seconds; 0 means off. */
export type TurnTimer = 0 | 60 | 120;
export const TURN_TIMERS: TurnTimer[] = [0, 60, 120];
export const MIN_SEATS_TO_START = 2;

export interface TableView {
  roomCode: string;
  /** Every Seat in the waiting room; once the game starts, only the filled Seats in game Seat order. */
  /** `takeover` is set while the Veteran AI plays a human's Seat (Takeover). */
  /** aiName: an AI Seat's default name, by number, shown while the host has not typed a name for it */
  seats: { status: SeatStatus; name: string; takeover?: boolean; aiName?: number }[];
  you: number;
  host: number;
  turnTimer: TurnTimer;
  /** Milliseconds left on the active Seat's turn timer when this view was sent; absent when no timer is running. */
  turnMsLeft?: number;
  game: GameView | null;
}

// Builds the state a client may see: deck order, the random state and later Rounds' Moonfalls stay on the server.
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
    moonfallAfter: state.moonfallAfter,
    charmSpent: state.charmSpent,
    phase: state.phase,
  };
}
