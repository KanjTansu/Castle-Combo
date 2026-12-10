import { SUITS, type AdventurerDef, type Market, type Suit } from '@night-bazaar/engine';

export interface SuitLeft {
  suit: Suit;
  deck: number;
  faceUp: number;
  discard: number;
}

// Per Suit of a market: how many of its adventurers are in the deck, face up and in the discard pile.
// The deck is worked out from public cards only: every adventurer of the market that is not face up, discarded or in a Guild.
export function suitsLeft(
  adventurers: AdventurerDef[],
  market: Market,
  stalls: { faceUp: string[]; discard: string[] },
  seats: { guild: { adventurerId: string }[] }[],
): SuitLeft[] {
  const all = adventurers.filter((a) => a.market === market);
  const seen = new Set([...stalls.faceUp, ...stalls.discard, ...seats.flatMap((s) => s.guild.map((p) => p.adventurerId))]);
  const count = (suit: Suit, among: AdventurerDef[]) => among.filter((a) => a.suits?.includes(suit)).length;
  const of = (ids: string[]) => all.filter((a) => ids.includes(a.id));
  const deck = all.filter((a) => !seen.has(a.id));
  return SUITS.filter((suit) => count(suit, all) > 0).map((suit) => ({
    suit,
    deck: count(suit, deck),
    faceUp: count(suit, of(stalls.faceUp)),
    discard: count(suit, of(stalls.discard)),
  }));
}
