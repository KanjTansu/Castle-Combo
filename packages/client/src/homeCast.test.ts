import { expect, it } from 'vitest';
import { ADVENTURERS, SUITS } from '@night-bazaar/engine';
import { homeCast } from './homeCast.ts';

it('picks one adventurer for each Suit, in Suit order, at both ends of the random range', () => {
  for (const random of [() => 0, () => 0.999999]) {
    expect(homeCast(ADVENTURERS, random).map((a) => a.suits?.[0])).toEqual(SUITS);
  }
});
