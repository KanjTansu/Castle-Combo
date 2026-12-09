import { describe, expect, it } from 'vitest';
import { guildCells } from './guildCells.ts';

describe('guildCells', () => {
  it('returns nine empty cells in row-major order for an empty Guild', () => {
    const cells = guildCells([]);
    expect(cells).toHaveLength(9);
    expect(cells.map((c) => (c.kind === 'empty' ? [c.row, c.col] : null))).toEqual([
      [0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2],
    ]);
  });

  it('puts each placement in the cell at its row and column', () => {
    const cells = guildCells([
      { adventurerId: 'moonlit-01', row: 1, col: 2 },
      { adventurerId: 'daylight-02', row: 0, col: 0 },
    ]);
    expect(cells[0]).toEqual({ kind: 'placed', placement: { adventurerId: 'daylight-02', row: 0, col: 0 } });
    expect(cells[5]).toEqual({ kind: 'placed', placement: { adventurerId: 'moonlit-01', row: 1, col: 2 } });
    expect(cells.filter((c) => c.kind === 'empty')).toHaveLength(7);
  });

  it('ignores placements outside the 3x3 Guild', () => {
    const cells = guildCells([{ adventurerId: 'moonlit-01', row: 3, col: 0 }]);
    expect(cells.every((c) => c.kind === 'empty')).toBe(true);
  });
});
