import type { CSSProperties } from 'react';
import type { AdventurerDef, Placement } from '@night-bazaar/engine';
import { guildWindow, miniWindow } from '../guildCells.ts';
import { th } from '../th.ts';
import { AdventurerCard } from './AdventurerCard.tsx';

interface Props {
  placements: Placement[];
  /** the catalog the placements come from, by id */
  defs: Record<string, AdventurerDef>;
  size: 'normal' | 'mini';
  /**
   * own: the bounding box of the placed cards plus `spots` (the legal spots on your turn), drawn as spot buttons; an empty Guild shows the starting 3x3.
   * frame: an opponent's placed cards only, moved into a fixed 3x3 frame.
   */
  layout: 'own' | 'frame';
  spots?: { row: number; col: number }[];
  /** a card is picked: the spots can be pressed */
  canPlace?: boolean;
  onSpot?: (row: number, col: number) => void;
}

// A Guild window. Spans only (plus spot buttons on your own Guild), so a framed Guild can sit inside a button (the opponent panel).
// The window's column and row counts go to CSS as --cols and --rows; the own Guild scales its cards to fit (table.css, .guild-fit).
export function GuildView({ placements, defs, size, layout, spots = [], canPlace, onSpot }: Props) {
  const win = layout === 'own' ? guildWindow(placements, spots) : miniWindow(placements);
  const style = { '--cols': win.cols, '--rows': win.rows } as CSSProperties;
  return (
    <span className={`guild-grid guild-${size} guild-${layout}${placements.length === 0 ? ' guild-empty' : ''}`} style={style}>
      {win.cells.map((cell) => {
        const key = `${cell.row},${cell.col}`;
        if (cell.kind === 'placed') {
          const { placement } = cell;
          return (
            <AdventurerCard
              key={`${key}:${placement.adventurerId}`}
              def={defs[placement.adventurerId]}
              bottled={placement.bottled}
              size={size}
              pinnable={size === 'normal'}
            />
          );
        }
        if (cell.kind === 'spot')
          return (
            <button
              key={key}
              type="button"
              className="spot"
              disabled={!canPlace || !onSpot}
              aria-label={th.table.emptySpot(cell.row - win.top + 1, cell.col - win.left + 1)}
              onClick={() => onSpot?.(cell.row, cell.col)}
            />
          );
        return <span key={key} className="gap" />;
      })}
    </span>
  );
}
