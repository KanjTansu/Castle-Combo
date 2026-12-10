import { describe, expect, it } from 'vitest';
import { ADVENTURERS, GUILD_SIZE, type AdventurerDef } from './index.ts';
import { simulateBalance } from './simulate.ts';

// One adventurer that decides the game, and 17 nobody can afford: every game reveals all 18 and places all 18.
const ace: AdventurerDef = { id: 'ace', market: 'daylight', cost: 0, scoring: { type: 'per', points: 100, market: 'daylight' } };
const duds: AdventurerDef[] = Array.from({ length: 17 }, (_, i) => ({ id: `dud-${i + 1}`, market: 'daylight', cost: 1000 }));

describe('simulateBalance', () => {
  it('gives the rates worked out by hand for a tiny card set', () => {
    const report = simulateBalance({ adventurers: [ace, ...duds], games: 20, seatCount: 2, seed: 7 });
    expect(report.adventurers).toHaveLength(18);
    // The ace is hired the moment it is face up, and its owner always wins.
    expect(report.adventurers[0]).toEqual({ adventurerId: 'ace', offered: 20, hired: 20, bottled: 0, wins: 20, hireRate: 1, winRate: 1 });
    // A dud is only ever taken as a Bottled curse, so it has no win rate.
    for (const dud of report.adventurers.slice(1))
      expect(dud).toEqual({ adventurerId: dud.adventurerId, offered: 20, hired: 0, bottled: 20, wins: 0, hireRate: 0, winRate: null });
  });

  it('gives the same report for the same seed, and another one for another seed', () => {
    const run = (seed: number) => simulateBalance({ adventurers: ADVENTURERS, games: 5, seatCount: 3, seed });
    expect(run(1)).toEqual(run(1));
    expect(run(1)).not.toEqual(run(2));
  }, 30_000);

  it('has counts that add up over the real card set', () => {
    const games = 10;
    const seatCount = 4;
    const { adventurers } = simulateBalance({ adventurers: ADVENTURERS, games, seatCount, seed: 3 });
    expect(adventurers.map((a) => a.adventurerId)).toEqual(ADVENTURERS.map((a) => a.id));
    const sum = (key: 'hired' | 'bottled' | 'wins') => adventurers.reduce((n, a) => n + a[key], 0);
    // Every placement of every Guild is one hire or one Bottled curse.
    expect(sum('hired') + sum('bottled')).toBe(games * seatCount * GUILD_SIZE * GUILD_SIZE);
    for (const a of adventurers) {
      expect(a.offered).toBeLessThanOrEqual(games);
      expect(a.hired + a.bottled).toBeLessThanOrEqual(a.offered);
      expect(a.wins).toBeLessThanOrEqual(a.hired);
      expect(a.hireRate).toBe(a.offered ? a.hired / a.offered : null);
      expect(a.winRate).toBe(a.hired ? a.wins / a.hired : null);
    }
  }, 30_000); // whole games with Veteran Seats: seconds, not milliseconds, on a busy machine
});
