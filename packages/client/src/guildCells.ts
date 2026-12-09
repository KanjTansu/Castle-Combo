import { GUILD_SIZE, legalSpots, type Placement } from '@night-bazaar/engine';

export type GuildCell =
  | { kind: 'placed'; row: number; col: number; placement: Placement }
  | { kind: 'spot'; row: number; col: number }
  | { kind: 'gap'; row: number; col: number };

/** A rectangle of the Guild: `rows` x `cols` cells in row-major order, starting at Guild coordinates (`top`, `left`). */
export interface GuildWindow {
  top: number;
  left: number;
  rows: number;
  cols: number;
  cells: GuildCell[];
}

type Point = { row: number; col: number };

function windowOver(box: Point[], rows: number | null, cols: number | null, cellAt: (p: Point) => GuildCell): GuildWindow {
  const top = Math.min(...box.map((p) => p.row));
  const left = Math.min(...box.map((p) => p.col));
  const height = rows ?? Math.max(...box.map((p) => p.row)) - top + 1;
  const width = cols ?? Math.max(...box.map((p) => p.col)) - left + 1;
  const cells = Array.from({ length: height * width }, (_, i) => cellAt({ row: top + Math.floor(i / width), col: left + (i % width) }));
  return { top, left, rows: height, cols: width, cells };
}

const find = (placements: Placement[], p: Point) => placements.find((q) => q.row === p.row && q.col === p.col);

// The window your Guild is drawn in: the bounding box of the placed cards and the given spots
// (the legal spots on your turn, none otherwise). An empty Guild always shows the starting 3x3 window.
// A cell is a placed card, a spot you may place on, or a gap that is not playable.
export function guildWindow(placements: Placement[], spots: Point[]): GuildWindow {
  const box: Point[] = [...placements, ...spots, ...(placements.length ? [] : legalSpots([]))];
  return windowOver(box, null, null, (p) => {
    const placement = find(placements, p);
    if (placement) return { kind: 'placed', ...p, placement };
    return spots.some((s) => s.row === p.row && s.col === p.col) ? { kind: 'spot', ...p } : { kind: 'gap', ...p };
  });
}

// An opponent's mini Guild: the placed cards only, moved into a fixed 3x3 frame from its top-left corner.
export function miniWindow(placements: Placement[]): GuildWindow {
  const box: Point[] = placements.length ? placements : [{ row: 0, col: 0 }];
  return windowOver(box, GUILD_SIZE, GUILD_SIZE, (p) => {
    const placement = find(placements, p);
    return placement ? { kind: 'placed', ...p, placement } : { kind: 'gap', ...p };
  });
}
