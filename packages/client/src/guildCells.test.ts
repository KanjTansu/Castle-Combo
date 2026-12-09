import { describe, expect, it } from 'vitest';
import { legalSpots, type Placement } from '@night-bazaar/engine';
import { guildWindow, miniWindow, type GuildWindow } from './guildCells.ts';

const at = (row: number, col: number, extra: Partial<Placement> = {}): Placement => ({ adventurerId: `a${row}${col}`, row, col, ...extra });
// the window drawn as text, top row first: P placed, B bottled, S spot, . gap
const picture = (w: GuildWindow) =>
  Array.from({ length: w.rows }, (_, r) =>
    w.cells
      .slice(r * w.cols, (r + 1) * w.cols)
      .map((c) => (c.kind === 'placed' ? (c.placement.bottled ? 'B' : 'P') : c.kind === 'spot' ? 'S' : '.'))
      .join(''),
  );

describe('guildWindow', () => {
  it('shows the starting 3x3 window of gaps for an empty Guild off turn', () => {
    const w = guildWindow([], []);
    expect([w.top, w.left, w.rows, w.cols]).toEqual([0, 0, 3, 3]);
    expect(picture(w)).toEqual(['...', '...', '...']);
  });

  it('shows nine spots for an empty Guild on your turn', () => {
    expect(picture(guildWindow([], legalSpots([])))).toEqual(['SSS', 'SSS', 'SSS']);
  });

  it('lists cells in row-major order with their Guild coordinates', () => {
    const w = guildWindow([at(0, 0)], legalSpots([at(0, 0)]));
    expect([w.top, w.left, w.rows, w.cols]).toEqual([-1, -1, 3, 3]);
    expect(w.cells.map((c) => [c.row, c.col])).toEqual([
      [-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 0], [0, 1], [1, -1], [1, 0], [1, 1],
    ]);
  });

  it('shows a single card alone off turn, and with its four neighbours on your turn', () => {
    expect(picture(guildWindow([at(0, 0)], []))).toEqual(['P']);
    expect(picture(guildWindow([at(0, 0)], legalSpots([at(0, 0)])))).toEqual(['.S.', 'SPS', '.S.']);
  });

  it('grows a 2x2 Guild into a 4x4 window with gaps in the corners', () => {
    const guild = [at(0, 0), at(0, 1), at(1, 0), at(1, 1, { bottled: true })];
    const w = guildWindow(guild, legalSpots(guild));
    expect([w.rows, w.cols]).toEqual([4, 4]);
    expect(picture(w)).toEqual(['.SS.', 'SPPS', 'SPBS', '.SS.']);
  });

  it('does not widen a full row, only grows it up and down', () => {
    const guild = [at(0, 0), at(0, 1), at(0, 2)];
    expect(picture(guildWindow(guild, legalSpots(guild)))).toEqual(['SSS', 'PPP', 'SSS']);
  });

  it('handles negative coordinates', () => {
    const guild = [at(-2, -1), at(-1, -1)];
    const w = guildWindow(guild, []);
    expect([w.top, w.left, w.rows, w.cols]).toEqual([-2, -1, 2, 1]);
    expect(picture(guildWindow(guild, legalSpots(guild)))).toEqual(['.S.', 'SPS', 'SPS', '.S.']);
  });

  it('keeps a Bottled curse as a placed cell', () => {
    const w = guildWindow([at(0, 0, { bottled: true })], []);
    expect(w.cells).toEqual([{ kind: 'placed', row: 0, col: 0, placement: { adventurerId: 'a00', row: 0, col: 0, bottled: true } }]);
  });
});

describe('miniWindow', () => {
  it('is always 3x3', () => {
    for (const guild of [[], [at(5, 5)], [at(0, 0), at(0, 1), at(0, 2), at(1, 0), at(1, 1), at(1, 2), at(2, 0), at(2, 1), at(2, 2)]]) {
      const w = miniWindow(guild);
      expect([w.rows, w.cols, w.cells.length]).toEqual([3, 3, 9]);
    }
  });

  it('moves the placed cards to the top-left of the frame, whatever their coordinates', () => {
    expect(picture(miniWindow([at(-3, 4), at(-2, 4, { bottled: true }), at(-2, 5)]))).toEqual(['P..', 'BP.', '...']);
  });

  it('shows only gaps for an empty Guild', () => {
    expect(picture(miniWindow([]))).toEqual(['...', '...', '...']);
  });
});
