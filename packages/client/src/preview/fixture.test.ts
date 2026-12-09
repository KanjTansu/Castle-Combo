import { describe, expect, it } from 'vitest';
import { ADVENTURERS, GUILD_SIZE } from '@night-bazaar/engine';
import { adventurerById } from '../catalog.ts';
import { SUITS } from '../suits.ts';
import { buildFixture, previewInfoOf, previewSuitsOf } from './fixture.ts';

describe.each([2, 3, 4, 5])('preview fixture with %i Seats', (n) => {
  const { view, suitsOf, resources } = buildFixture(n);
  const game = view.game!;

  it('has N named Seats, you are Seat 0 and it is your turn', () => {
    expect(view.seats).toHaveLength(n);
    expect(game.seats).toHaveLength(n);
    expect(resources).toHaveLength(n);
    expect(view.seats.every((s) => s.name.length > 0)).toBe(true);
    expect(view.you).toBe(0);
    expect(game.activeSeat).toBe(0);
    expect(game.phase).toBe('playing');
  });

  it('gives you 5 placed adventurers and opponents 2 to 9', () => {
    expect(game.seats[0].guild).toHaveLength(5);
    for (const seat of game.seats.slice(1)) {
      expect(seat.guild.length).toBeGreaterThanOrEqual(2);
      expect(seat.guild.length).toBeLessThanOrEqual(9);
    }
  });

  it('keeps every placement inside the 3x3 Guild with no spot used twice', () => {
    for (const seat of game.seats) {
      const spots = seat.guild.map((p) => `${p.row},${p.col}`);
      expect(new Set(spots).size).toBe(spots.length);
      for (const p of seat.guild) {
        expect(p.row).toBeGreaterThanOrEqual(0);
        expect(p.row).toBeLessThan(GUILD_SIZE);
        expect(p.col).toBeGreaterThanOrEqual(0);
        expect(p.col).toBeLessThan(GUILD_SIZE);
      }
    }
  });

  it('uses no adventurer twice across Guilds and face-up Markets', () => {
    const ids = [...game.seats.flatMap((s) => s.guild.map((p) => p.adventurerId)), ...game.markets.moonlit.faceUp, ...game.markets.daylight.faceUp];
    expect(new Set(ids).size).toBe(ids.length);
    expect(game.markets.moonlit.faceUp).toHaveLength(3);
    expect(game.markets.daylight.faceUp).toHaveLength(3);
  });

  it('only uses adventurer ids that exist in the engine catalog', () => {
    const ids = [...game.seats.flatMap((s) => s.guild.map((p) => p.adventurerId)), ...game.markets.moonlit.faceUp, ...game.markets.daylight.faceUp];
    for (const id of ids) expect(adventurerById[id]).toBeDefined();
  });

  it('gives every Seat Silver and Charms', () => {
    for (const r of resources) {
      expect(r.silver).toBeGreaterThan(0);
      expect(r.charms).toBeGreaterThanOrEqual(0);
    }
  });

  it('covers all six Suits across the visible adventurers, with 1 or 2 Suits each', () => {
    const ids = [...game.seats.flatMap((s) => s.guild.map((p) => p.adventurerId)), ...game.markets.moonlit.faceUp, ...game.markets.daylight.faceUp];
    const seen = new Set(ids.flatMap((id) => suitsOf(id) ?? []));
    for (const suit of SUITS) expect(seen.has(suit)).toBe(true);
    for (const id of ids) expect([1, 2]).toContain(suitsOf(id)?.length);
  });
});

describe('previewInfoOf over all 48 adventurers', () => {
  const infos = ADVENTURERS.map((a) => ({ id: a.id, info: previewInfoOf(a.id) }));
  const abilities = infos.flatMap((x) => (x.info.ability ? [x.info.ability] : []));
  const scorings = infos.flatMap((x) => (x.info.scoring ? [x.info.scoring] : []));

  it('is deterministic', () => {
    expect(ADVENTURERS.map((a) => previewInfoOf(a.id))).toEqual(infos.map((x) => x.info));
  });

  it('shows every ability kind, with both resources', () => {
    expect(new Set(abilities.map((a) => a.kind))).toEqual(new Set(['gain', 'gainPerSuit', 'gainPerNeighborSuit', 'opponentsGain']));
    expect(new Set(abilities.map((a) => a.resource))).toEqual(new Set(['silver', 'charm']));
    expect(infos.some((x) => !x.info.ability)).toBe(true);
  });

  it('shows every scoring kind and every perSuit scope, and at least two vials', () => {
    expect(new Set(scorings.map((s) => s.kind))).toEqual(new Set(['perSuit', 'perDistinctSuit', 'perMissingSuit', 'ifSuitMissing', 'vial']));
    const scopes = scorings.flatMap((s) => (s.kind === 'perSuit' ? [s.scope] : []));
    expect(new Set(scopes)).toEqual(new Set(['guild', 'row', 'column', 'cross']));
    expect(scorings.filter((s) => s.kind === 'vial').length).toBeGreaterThanOrEqual(2);
  });

  it('gives positive amounts and points', () => {
    for (const a of abilities) expect(a.amount).toBeGreaterThan(0);
    for (const s of scorings) {
      if (s.kind === 'vial') {
        expect(s.capacity).toBeGreaterThan(0);
        expect(s.pointsPerSilver).toBeGreaterThan(0);
      } else expect(s.points).toBeGreaterThan(0);
    }
  });

  it('has discounts for each market and some Moon icons', () => {
    const discounts = infos.flatMap((x) => (x.info.discount ? [x.info.discount] : []));
    expect(new Set(discounts.map((d) => d.market))).toEqual(new Set(['moonlit', 'daylight']));
    for (const d of discounts) expect(d.amount).toBeGreaterThan(0);
    expect(infos.filter((x) => x.info.moonIcon).length).toBeGreaterThanOrEqual(2);
  });

  it('usually mentions one of its own Suits', () => {
    const mentions = infos.flatMap((x) => [x.info.ability, x.info.scoring].flatMap((e) => (e && 'suit' in e ? [{ id: x.id, suit: e.suit }] : [])));
    expect(mentions.length).toBeGreaterThan(20);
    const own = mentions.filter((m) => previewSuitsOf(m.id).includes(m.suit)).length;
    expect(own / mentions.length).toBeGreaterThan(0.7);
  });
});
