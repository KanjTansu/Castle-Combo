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

// One thing to count: a Suit, a market, Bottled curses, discounts, a cost limit or (abilities only) Guild cells.
const expectCount = (count: Record<string, unknown>, id: string, ability: boolean) => {
  expect(Object.keys(count), id).toHaveLength(1);
  const [[key, value]] = Object.entries(count);
  if (key === 'suit') expect(SUITS, id).toContain(value);
  else if (key === 'market') expect(MARKETS, id).toContain(value);
  else if (key === 'bottled' || key === 'discount') expect(value, id).toBe(true);
  else if (key === 'cells' && ability) expect(['filled', 'empty'], id).toContain(value);
  else {
    expect(['costAtMost', 'costAtLeast'], id).toContain(key);
    expect(Number.isInteger(value) && (value as number) >= 0, id).toBe(true);
  }
};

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

  it('gives every adventurer one or two Suits, which may be one Suit doubled', () => {
    for (const a of ADVENTURERS) {
      expect([1, 2], a.id).toContain(a.suits?.length);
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
        expect(positive(e.silver) || positive(e.charms) || positive(e.fill), a.id).toBe(true);
        for (const n of [e.silver, e.charms, e.fill]) expect(n === undefined || positive(n), a.id).toBe(true);
        // a fill is its own line on the card: a fixed amount on the hiring player's own Treasuries
        if (e.fill) expect([e.to, e.per, e.silver, e.charms], a.id).toEqual(['self', undefined, undefined, undefined]);
        if (e.per) expectCount(e.per, a.id, true);
        // a neighbor-Guild count: the hiring player gains per card of the neighbor, never per Guild cell
        if (e.of) expect([e.of, e.to, !!e.per && !('cells' in e.per)], a.id).toEqual(['neighbor', 'self', true]);
      }
      // an OR offers exactly two sides and nothing else on the card, both counting the chosen neighbor's Guild
      const sides = a.ability!.map((e) => e.or);
      if (sides.some((s) => s !== undefined)) expect(a.ability!.map((e) => [e.or, e.of]), a.id).toEqual([[0, 'neighbor'], [1, 'neighbor']]);
    }
  });

  it('gives every adventurer a scoring condition from a supported family', () => {
    for (const a of ADVENTURERS) {
      const s = a.scoring!;
      expect(['per', 'cursed', 'position', 'distinct', 'missing', 'sets', 'treasury'], a.id).toContain(s?.type);
      expect(positive(s.type === 'treasury' ? s.capacity : s.points), a.id).toBe(true);
      if ((s.type === 'per' || s.type === 'distinct') && s.area) expect(['row', 'column', 'cross'], a.id).toContain(s.area);
      // counting every adventurer is a flat bonus with no synergy: per always names what it counts
      if (s.type === 'per') {
        const { type, points, area, ...count } = s;
        expectCount(count, a.id, false);
        // a cost limit or Bottled curses count the whole Guild
        if (!('suit' in s) && !('market' in s)) expect(area, a.id).toBeUndefined();
      }
      if (s.type === 'position') expect(['top-row', 'middle-row', 'bottom-row', 'left-column', 'center-column', 'right-column', 'corner', 'edge'], a.id).toContain(s.position);
      if (s.type === 'treasury') expect(s.points === undefined || positive(s.points), a.id).toBe(true);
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
        expect([...MARKETS, 'both'], a.id).toContain(a.discount.market);
        expect(positive(a.discount.amount), a.id).toBe(true);
      }
      if (a.moon) expect(MARKETS, a.id).toContain(a.moon);
    }
    expect(ADVENTURERS.some((a) => a.discount)).toBe(true);
    expect(ADVENTURERS.some((a) => a.moon)).toBe(true);
  });

  it('moves the Moon only to the other market, at least six per market', () => {
    // a hire happens in the market the Moon is on, so a Moon icon to its own market does nothing
    for (const a of ADVENTURERS) if (a.moon) expect(a.moon, a.id).not.toBe(a.market);
    for (const market of MARKETS) expect(ADVENTURERS.filter((a) => a.market === market && a.moon).length, market).toBeGreaterThanOrEqual(6);
  });

  it('scores every adventurer to whole points in a full Guild', () => {
    for (let i = 0; i < ADVENTURERS.length; i += 9) {
      const guild = ADVENTURERS.slice(i, i + 9).map((a, k) => ({ adventurerId: a.id, row: Math.floor(k / 3), col: k % 3 }));
      const [score] = finalScores({ adventurers: ADVENTURERS, seats: [{ guild, silver: 5, charms: 0 }] });
      for (const a of score.adventurers) expect(Number.isInteger(a.points) && a.points >= 0, a.adventurerId).toBe(true);
    }
  });
});
