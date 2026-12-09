import type { Placement } from '@night-bazaar/engine';
import type { CardInfo } from '../cardInfo.ts';
import { adventurerById } from '../catalog.ts';
import { guildCells } from '../guildCells.ts';
import type { Suit } from '../suits.ts';
import { th } from '../th.ts';
import { AdventurerCard } from './AdventurerCard.tsx';

interface Props {
  placements: Placement[];
  size: 'normal' | 'mini';
  /** shortcut: Suits per adventurer come from the engine once tickets 06 and 13 land */
  suitsOf?: (adventurerId: string) => Suit[] | undefined;
  /** shortcut: ability, scoring, discount and Moon icon come from the engine once tickets 06, 07 and 13 land */
  infoOf?: (adventurerId: string) => CardInfo | undefined;
  canPlace?: boolean;
  onSpot?: (row: number, col: number) => void;
}

// The 3x3 Guild. Spans only, so it can sit inside a button (the opponent panel).
export function GuildView({ placements, size, suitsOf, infoOf, canPlace, onSpot }: Props) {
  return (
    <span className={`guild-grid guild-${size}`}>
      {guildCells(placements).map((cell) => {
        if (cell.kind === 'placed') {
          const def = adventurerById[cell.placement.adventurerId];
          return (
            <AdventurerCard
              key={def.id}
              name={th.adventurers[def.id]}
              market={def.market}
              cost={def.cost}
              suits={suitsOf?.(def.id)}
              info={infoOf?.(def.id)}
              size={size}
              pinnable={size === 'normal'}
            />
          );
        }
        const key = `${cell.row}-${cell.col}`;
        return canPlace && onSpot ? (
          <button key={key} type="button" className="spot open" aria-label={th.table.emptySpot(cell.row + 1, cell.col + 1)} onClick={() => onSpot(cell.row, cell.col)} />
        ) : (
          <span key={key} className="spot" />
        );
      })}
    </span>
  );
}
