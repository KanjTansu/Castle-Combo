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
  charmSpent: boolean;
  phase: GameState['phase'];
}

export interface TableView {
  roomCode: string;
  seats: { name: string }[];
  you: number;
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
    charmSpent: state.charmSpent,
    phase: state.phase,
  };
}
