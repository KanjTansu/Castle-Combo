import { describe, expect, it } from 'vitest';
import { ADVENTURERS, GUILD_SIZE } from './index.ts';
import { mergeTelemetry, simulateTelemetry } from './telemetry.ts';

describe('simulateTelemetry', () => {
  const games = 6;
  const seatCount = 3;
  const run = (seed: number) => simulateTelemetry({ adventurers: ADVENTURERS, games, seatCount, seed });
  const t = run(5);
  const cards = Object.values(t.cards);
  const hires = (c: (typeof cards)[number]) => c.phases.reduce((n, p) => n + p.hired, 0);

  it('has tallies that add up', () => {
    const placements = games * seatCount * GUILD_SIZE * GUILD_SIZE;
    expect(cards.reduce((n, c) => n + hires(c) + c.bottled, 0)).toBe(placements);
    expect(cards.reduce((n, c) => n + c.bottled, 0)).toBe(t.bottles);
    // Each Seat hires three times per phase at most; every placement had its adventurer in front of the Seat.
    for (const k of [0, 1, 2]) expect(cards.reduce((n, c) => n + c.phases[k].hired, 0)).toBeLessThanOrEqual(placements / 3);
    for (const c of cards) {
      expect(c.affordable).toBeLessThanOrEqual(c.seen);
      expect(hires(c)).toBeLessThanOrEqual(c.affordable);
      expect(c.bottledAffordable).toBeLessThanOrEqual(c.bottled);
      expect(hires(c) + c.bottled).toBeLessThanOrEqual(c.seen);
    }
    // Every Seat is in exactly one market group, one Bottled-curse group and one turn-order group.
    for (const prefix of ['market:', 'bottles:', 'order:'])
      expect(Object.entries(t.groups).reduce((n, [key, g]) => n + (key.startsWith(prefix) ? g.seats : 0), 0)).toBe(games * seatCount);
    expect(t.winners).toBeGreaterThanOrEqual(games);
    expect(t.score.min).toBeLessThanOrEqual(t.score.sum / (games * seatCount));
    expect(t.score.max).toBeGreaterThanOrEqual(t.winnerScore / t.winners);
  });

  it('gives the same tallies for the same seed, and merges by adding', () => {
    expect(run(5)).toEqual(t);
    const merged = mergeTelemetry(t, t);
    expect(merged.games).toBe(2 * games);
    expect(merged.seatCount).toBe(seatCount);
    expect(merged.score).toEqual({ sum: 2 * t.score.sum, min: t.score.min, max: t.score.max });
    expect(merged.cards['daylight-01'].seen).toBe(2 * t.cards['daylight-01'].seen);
    expect(merged.groups['order:1'].seats).toBe(2 * games);
  });
}, 60_000);
