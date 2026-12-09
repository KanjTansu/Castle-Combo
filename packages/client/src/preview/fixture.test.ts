import { describe, expect, it } from 'vitest';
import { GUILD_SIZE, hireCost, legalSpots, turnsUntilMoonfall, type Placement } from '@night-bazaar/engine';
import { indexById } from '../catalog.ts';
import { guildWindow } from '../guildCells.ts';
import { buildFixture } from './fixture.ts';
import { sampleCatalog } from './sampleCatalog.ts';

const defs = indexById(sampleCatalog);

// every placement after the first touches an earlier one, as the placement rules require
function connected(guild: Placement[]) {
  return guild.every((p, i) => i === 0 || guild.slice(0, i).some((q) => Math.abs(q.row - p.row) + Math.abs(q.col - p.col) === 1));
}

describe.each([2, 3, 4, 5])('preview fixture with %i Seats', (n) => {
  const { view } = buildFixture(n);
  const game = view.game!;
  const ids = [
    ...game.seats.flatMap((s) => s.guild.map((p) => p.adventurerId)),
    ...game.markets.moonlit.faceUp,
    ...game.markets.daylight.faceUp,
    ...game.markets.moonlit.discard,
    ...game.markets.daylight.discard,
  ];

  it('has N filled Seats; you are Seat 0, the host, and it is your turn', () => {
    expect(view.seats).toHaveLength(n);
    expect(game.seats).toHaveLength(n);
    expect(view.seats.every((s) => s.status === 'human' && s.name.length > 0)).toBe(true);
    expect([view.you, view.host, game.activeSeat]).toEqual([0, 0, 0]);
    expect(game.phase).toBe('playing');
    expect(game.charmSpent).toBe(false);
    expect([0, 60, 120]).toContain(view.turnTimer);
    expect(game.firstSeat).toBeGreaterThanOrEqual(0);
    expect(game.firstSeat).toBeLessThan(n);
    expect(turnsUntilMoonfall(game)).not.toBeNull();
  });

  it('gives every Seat Silver and Charms, and you a Charm to spend', () => {
    for (const s of game.seats) {
      expect(s.silver).toBeGreaterThanOrEqual(0);
      expect(s.charms).toBeGreaterThanOrEqual(0);
    }
    expect(game.seats[0].charms).toBeGreaterThan(0);
  });

  it('builds every Guild by the placement rules: distinct spots, connected, at most 3 wide and 3 tall', () => {
    for (const { guild } of game.seats) {
      expect(new Set(guild.map((p) => `${p.row},${p.col}`)).size).toBe(guild.length);
      expect(guild.length).toBeLessThanOrEqual(GUILD_SIZE * GUILD_SIZE);
      expect(connected(guild)).toBe(true);
      for (const axis of ['row', 'col'] as const) {
        const values = guild.map((p) => p[axis]);
        if (values.length) expect(Math.max(...values) - Math.min(...values)).toBeLessThan(GUILD_SIZE);
      }
    }
  });

  it('gives your Guild a Bottled curse and a 4-wide window on your turn', () => {
    const mine = game.seats[0].guild;
    expect(mine.some((p) => p.bottled)).toBe(true);
    expect(guildWindow(mine, legalSpots(mine)).cols).toBe(4);
  });

  it('uses each adventurer once, all from the sample catalog', () => {
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(defs[id]).toBeDefined();
    expect(game.markets.moonlit.faceUp).toHaveLength(3);
    expect(game.markets.daylight.faceUp).toHaveLength(3);
    expect(game.markets.moonlit.discard.length + game.markets.daylight.discard.length).toBeGreaterThan(0);
  });

  it('keeps every adventurer in its own market', () => {
    for (const market of ['moonlit', 'daylight'] as const)
      for (const id of [...game.markets[market].faceUp, ...game.markets[market].discard]) expect(defs[id].market).toBe(market);
  });

  it('opens a market that offers a neighbor card, an affordable card and one you cannot afford', () => {
    const open = game.markets[game.moon].faceUp;
    const me = game.seats[0];
    const cost = (id: string) => hireCost(sampleCatalog, me.guild, id);
    expect(open.some((id) => defs[id].ability?.some((e) => e.to === 'neighbor') && cost(id) <= me.silver)).toBe(true);
    expect(open.some((id) => cost(id) > me.silver)).toBe(true);
  });

  it('counts each deck as the catalog adventurers not shown anywhere', () => {
    for (const market of ['moonlit', 'daylight'] as const) {
      const shown = ids.filter((id) => defs[id].market === market).length;
      expect(game.markets[market].deckCount).toBe(sampleCatalog.filter((a) => a.market === market).length - shown);
    }
  });
});
