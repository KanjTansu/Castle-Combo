// Balance values for the turn rules; change them here, not in the engine logic.
export const MARKET_SIZE = 3; // face-up adventurers per market
export const STARTING_SILVER = 15;
export const STARTING_CHARMS = 2;
// Moonfalls per game, by Seat count. Each is a multiple of its Seat count, so every Seat opens a turn after Moonfall equally often.
export const MOONFALLS_PER_GAME: Record<number, number> = { 2: 6, 3: 6, 4: 4, 5: 5 };
export const BOTTLED_SILVER = 6;
export const BOTTLED_CHARMS = 2;
