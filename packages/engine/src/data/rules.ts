// Balance values for the turn rules; change them here, not in the engine logic.
export const MARKET_SIZE = 3; // face-up adventurers per market
export const STARTING_SILVER = 15;
export const STARTING_CHARMS = 2;
// Moonfalls per game, by Seat count. A multiple of the Seat count gives every Seat as many turns after Moonfall;
// one short of a multiple gives the opening Seat one less than every other Seat. Keep to those two.
export const MOONFALLS_PER_GAME: Record<number, number> = { 2: 7, 3: 5, 4: 7, 5: 5 };
export const BOTTLED_SILVER = 6;
export const BOTTLED_CHARMS = 2;
