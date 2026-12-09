import { GUILD_SIZE, type Placement } from '@night-bazaar/engine';

export type GuildCell = { kind: 'placed'; placement: Placement } | { kind: 'empty'; row: number; col: number };

// The 3x3 Guild as nine cells in row-major order: a placement where one stands, an empty spot otherwise.
export function guildCells(placements: Placement[]): GuildCell[] {
  return Array.from({ length: GUILD_SIZE * GUILD_SIZE }, (_, i): GuildCell => {
    const row = Math.floor(i / GUILD_SIZE);
    const col = i % GUILD_SIZE;
    const placement = placements.find((p) => p.row === row && p.col === col);
    return placement ? { kind: 'placed', placement } : { kind: 'empty', row, col };
  });
}
