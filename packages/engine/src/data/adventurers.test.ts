import { describe, expect, it } from 'vitest';
import { ADVENTURERS, SUITS, finalScores, type Market, type Suit } from '../index.ts';

const HOME: Record<Suit, Market> = {
  seers: 'moonlit',
  alchemists: 'moonlit',
  enchanters: 'moonlit',
  hunters: 'daylight',
  mercenaries: 'daylight',
  smiths: 'daylight',
};
const MARKETS = ['moonlit', 'daylight'];
const positive = (n: unknown) => Number.isInteger(n) && (n as number) > 0;

describe('the adventurer set', () => {
  it('has 78 adventurers with unique ids, 39 per market', () => {
    expect(ADVENTURERS).toHaveLength(78);
    expect(new Set(ADVENTURERS.map((a) => a.id)).size).toBe(78);
    for (const market of MARKETS) expect(ADVENTURERS.filter((a) => a.market === market)).toHaveLength(39);
  });

  it('costs 0 to 7 Silver, using the whole range', () => {
    for (const a of ADVENTURERS) expect([0, 1, 2, 3, 4, 5, 6, 7], a.id).toContain(a.cost);
    expect(Math.min(...ADVENTURERS.map((a) => a.cost))).toBe(0);
    expect(Math.max(...ADVENTURERS.map((a) => a.cost))).toBe(7);
  });

  it('gives every adventurer one or two different Suits', () => {
    for (const a of ADVENTURERS) {
      expect([1, 2], a.id).toContain(a.suits?.length);
      expect(new Set(a.suits).size, a.id).toBe(a.suits!.length);
      for (const suit of a.suits!) expect(SUITS, a.id).toContain(suit);
    }
  });

  it('shows each Suit 15 to 20 times, mostly in its home market', () => {
    for (const suit of SUITS) {
      const cards = ADVENTURERS.filter((a) => a.suits?.includes(suit));
      expect(cards.length, suit).toBeGreaterThanOrEqual(15);
      expect(cards.length, suit).toBeLessThanOrEqual(20);
      const home = cards.filter((a) => a.market === HOME[suit]).length;
      expect(home, suit).toBeGreaterThan(cards.length - home);
    }
  });

  it('gives every adventurer an ability from a supported family', () => {
    for (const a of ADVENTURERS) {
      expect(a.ability?.length, a.id).toBeGreaterThan(0);
      for (const e of a.ability!) {
        expect(['self', 'neighbor', 'opponents'], a.id).toContain(e.to);
        expect(positive(e.silver) || positive(e.charms), a.id).toBe(true);
        for (const n of [e.silver, e.charms]) expect(n === undefined || positive(n), a.id).toBe(true);
        if (e.per) {
          expect(Object.keys(e.per), a.id).toHaveLength(1);
          if ('suit' in e.per) expect(SUITS, a.id).toContain(e.per.suit);
          else if ('market' in e.per) expect(MARKETS, a.id).toContain(e.per.market);
          else expect(e.per, a.id).toEqual({ bottled: true });
        }
      }
    }
  });

  it('gives every adventurer a scoring condition from a supported family', () => {
    for (const a of ADVENTURERS) {
      const s = a.scoring!;
      expect(['per', 'distinct', 'missing', 'sets', 'treasury'], a.id).toContain(s?.type);
      expect(positive(s.type === 'treasury' ? s.capacity : s.points), a.id).toBe(true);
      if ((s.type === 'per' || s.type === 'distinct') && s.area) expect(['row', 'column', 'cross'], a.id).toContain(s.area);
      // counting every adventurer is a flat bonus with no synergy: per always names a Suit or a market
      if (s.type === 'per') expect('suit' in s ? SUITS : ['moonlit', 'daylight'], a.id).toContain('suit' in s ? s.suit : s.market);
      if (s.type === 'missing' && s.suit) expect(SUITS, a.id).toContain(s.suit);
      if (s.type === 'sets') {
        expect(s.suits.length, a.id).toBeGreaterThanOrEqual(2);
        for (const suit of s.suits) expect(SUITS, a.id).toContain(suit);
      }
    }
  });

  it('keeps discounts and Moon icons to real markets and whole Silver', () => {
    for (const a of ADVENTURERS) {
      if (a.discount) {
        expect(MARKETS, a.id).toContain(a.discount.market);
        expect(positive(a.discount.amount), a.id).toBe(true);
      }
      if (a.moon) expect(MARKETS, a.id).toContain(a.moon);
    }
    expect(ADVENTURERS.some((a) => a.discount)).toBe(true);
    expect(ADVENTURERS.some((a) => a.moon)).toBe(true);
  });

  it('scores every adventurer to whole points in a full Guild', () => {
    for (let i = 0; i < ADVENTURERS.length; i += 9) {
      const guild = ADVENTURERS.slice(i, i + 9).map((a, k) => ({ adventurerId: a.id, row: Math.floor(k / 3), col: k % 3 }));
      const [score] = finalScores({ adventurers: ADVENTURERS, seats: [{ guild, silver: 5, charms: 0 }] });
      for (const a of score.adventurers) expect(Number.isInteger(a.points) && a.points >= 0, a.adventurerId).toBe(true);
    }
  });
});
