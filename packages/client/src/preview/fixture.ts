import type { Market, Placement } from '@night-bazaar/engine';
import type { TableView } from '../../../server/src/view.ts';
import { th } from '../th.ts';
import { sampleCatalog } from './sampleCatalog.ts';

// Development-only table fixture for ?preview=N: N Seats over the sample catalog, you are Seat 0 and it is your turn.
// Your Guild is a 2x2 block with one Bottled curse, so on your turn its window (cards plus legal spots) is 4 x 4, the largest.
// The open market shows a card whose ability names one neighbor, an affordable card and one you cannot afford.

const MINE: Placement[] = [
  { adventurerId: 'moonlit-03', row: 0, col: 0 }, // discount: the Moonlit Stalls cost 1 less
  { adventurerId: 'daylight-02', row: 0, col: 1 },
  { adventurerId: 'moonlit-05', row: 1, col: 0 },
  { adventurerId: 'daylight-05', row: 1, col: 1, bottled: true },
];
const FACE_UP: Record<Market, string[]> = {
  moonlit: ['moonlit-09', 'moonlit-02', 'moonlit-23'],
  daylight: ['daylight-01', 'daylight-03', 'daylight-08'],
};
const DISCARD: Record<Market, string[]> = { moonlit: ['moonlit-04', 'moonlit-06'], daylight: ['daylight-06'] };
const OPPONENT_GUILD_SIZES = [9, 2, 6, 4];
// a Guild filled in this order stays connected at every size
const SNAKE = [
  [0, 0], [0, 1], [0, 2], [1, 2], [1, 1], [1, 0], [2, 0], [2, 1], [2, 2],
];

export function buildFixture(seatCount: number): { view: TableView } {
  const used = new Set([...MINE.map((p) => p.adventurerId), ...Object.values(FACE_UP).flat(), ...Object.values(DISCARD).flat()]);
  const pool = sampleCatalog.map((a) => a.id).filter((id) => !used.has(id));
  // opponents' Guilds: alternate markets, and every other one sits at negative coordinates (Guilds grow in any direction)
  const opponentGuild = (size: number, j: number): Placement[] => {
    const shift = j % 2 ? -1 : 0;
    return SNAKE.slice(0, size).map(([row, col], i) => {
      const market: Market = i % 2 ? 'daylight' : 'moonlit';
      const index = pool.findIndex((id) => id.startsWith(market));
      const [adventurerId] = pool.splice(index === -1 ? 0 : index, 1);
      return { adventurerId, row: row + shift, col: col + shift, ...(i === 4 && j === 0 && { bottled: true as const }) };
    });
  };
  const seats = Array.from({ length: seatCount }, (_, i) =>
    i === 0
      ? { guild: MINE, silver: 4, charms: 2 }
      : { guild: opponentGuild(OPPONENT_GUILD_SIZES[(i - 1) % OPPONENT_GUILD_SIZES.length], i - 1), silver: 3 + i * 2, charms: i % 3 },
  );
  const deckCount = (market: Market) => pool.filter((id) => id.startsWith(market)).length;

  return {
    view: {
      roomCode: 'ABC123',
      seats: Array.from({ length: seatCount }, (_, i) => ({ status: 'human' as const, name: th.preview.seatName(i) })),
      you: 0,
      host: 0,
      turnTimer: 60,
      game: {
        markets: {
          moonlit: { faceUp: FACE_UP.moonlit, deckCount: deckCount('moonlit'), discard: DISCARD.moonlit },
          daylight: { faceUp: FACE_UP.daylight, deckCount: deckCount('daylight'), discard: DISCARD.daylight },
        },
        moon: 'moonlit',
        seats,
        activeSeat: 0,
        firstSeat: 0,
        moonfallAfter: 0,
        charmSpent: false,
        phase: 'playing',
      },
    },
  };
}
