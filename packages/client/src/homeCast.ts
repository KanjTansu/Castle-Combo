import { SUITS, type AdventurerDef } from '@night-bazaar/engine';

/** The adventurers greeting players on Home: one picked at random for each Suit. */
export const homeCast = (adventurers: AdventurerDef[], random: () => number = Math.random): AdventurerDef[] =>
  SUITS.flatMap((suit) => {
    const pool = adventurers.filter((a) => a.suits?.[0] === suit);
    return pool.length ? [pool[Math.floor(random() * pool.length)]] : [];
  });
