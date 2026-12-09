import { describe, expect, it } from 'vitest';
import { ADVENTURERS, SUITS } from '@night-bazaar/engine';
import { sampleCatalog } from './sampleCatalog.ts';

const effects = sampleCatalog.flatMap((a) => a.ability ?? []);
const scorings = sampleCatalog.flatMap((a) => (a.scoring ? [a.scoring] : []));

describe('sample catalog', () => {
  it('has the same 48 ids, markets and costs as the engine, in the same order', () => {
    expect(sampleCatalog).toHaveLength(48);
    expect(sampleCatalog.map(({ id, market, cost }) => ({ id, market, cost }))).toEqual(ADVENTURERS.map(({ id, market, cost }) => ({ id, market, cost })));
  });

  it("keeps the engine's own sample entries exactly", () => {
    for (const def of ADVENTURERS.filter((a) => a.suits)) expect(sampleCatalog.find((a) => a.id === def.id)).toEqual(def);
  });

  it('gives every adventurer 1 or 2 Suits, and shows all six', () => {
    for (const a of sampleCatalog) expect([1, 2]).toContain(a.suits?.length);
    expect(new Set(sampleCatalog.flatMap((a) => a.suits))).toEqual(new Set(SUITS));
  });

  it('gives most adventurers an ability and a scoring condition, but not all', () => {
    expect(sampleCatalog.filter((a) => a.ability).length).toBeGreaterThan(30);
    expect(sampleCatalog.filter((a) => a.scoring).length).toBeGreaterThan(30);
    expect(sampleCatalog.some((a) => !a.ability)).toBe(true);
    expect(sampleCatalog.some((a) => !a.scoring)).toBe(true);
  });

  it('covers every Effect target, Silver and Charms, and every kind of count', () => {
    expect(new Set(effects.map((e) => e.to))).toEqual(new Set(['self', 'neighbor', 'opponents']));
    expect(effects.some((e) => e.silver)).toBe(true);
    expect(effects.some((e) => e.charms)).toBe(true);
    expect(effects.some((e) => e.silver && e.charms)).toBe(true);
    const per = effects.flatMap((e) => (e.per ? [e.per] : []));
    expect(per.some((p) => 'suit' in p)).toBe(true);
    expect(new Set(per.flatMap((p) => ('market' in p ? [p.market] : [])))).toEqual(new Set(['moonlit', 'daylight']));
    expect(per.some((p) => 'bottled' in p)).toBe(true);
    expect(sampleCatalog.some((a) => (a.ability?.length ?? 0) > 1)).toBe(true);
  });

  it('covers every Scoring type and area, with and without a Suit', () => {
    expect(new Set(scorings.map((s) => s.type))).toEqual(new Set(['per', 'distinct', 'missing', 'sets', 'vial']));
    const per = scorings.flatMap((s) => (s.type === 'per' ? [s] : []));
    expect(new Set(per.map((s) => s.area ?? 'guild'))).toEqual(new Set(['guild', 'row', 'column', 'cross']));
    expect(per.some((s) => s.suit) && per.some((s) => !s.suit)).toBe(true);
    const missing = scorings.flatMap((s) => (s.type === 'missing' ? [s] : []));
    expect(missing.some((s) => s.suit) && missing.some((s) => !s.suit)).toBe(true);
    expect(scorings.filter((s) => s.type === 'vial').length).toBeGreaterThanOrEqual(2);
  });

  it('has discounts for both markets and Moon icons pointing at both markets', () => {
    expect(new Set(sampleCatalog.flatMap((a) => (a.discount ? [a.discount.market] : [])))).toEqual(new Set(['moonlit', 'daylight']));
    expect(new Set(sampleCatalog.flatMap((a) => (a.moon ? [a.moon] : [])))).toEqual(new Set(['moonlit', 'daylight']));
  });
});
