import { GUILD_SIZE, type Placement } from '@night-bazaar/engine';
import type { TableView } from '../../../server/src/view.ts';
import type { CardInfo, Resource, ScoringInfo } from '../cardInfo.ts';
import { adventurerById } from '../catalog.ts';
import { SUITS, type Suit } from '../suits.ts';
import { th } from '../th.ts';

// Development-only table fixture for ?preview=N: N Seats, you are Seat 0 and it is your turn.
// shortcut: Suits, Silver and Charms are invented here until tickets 02, 06 and 13 put them in the engine and the view.

const OPPONENT_GUILD_SIZES = [9, 2, 6, 4];
const MY_GUILD_SIZE = 5;

const numberOf = (id: string) => Number(id.slice(-2));

// 1 or 2 Suits per adventurer, from the id alone: deterministic, and every Suit shows up.
export function previewSuitsOf(id: string): Suit[] {
  const n = numberOf(id);
  const shift = id.startsWith('daylight') ? 3 : 0;
  const suits = [SUITS[(n + shift) % SUITS.length]];
  if (n % 3 === 0) suits.push(SUITS[(n + shift + 2) % SUITS.length]);
  return suits;
}

const ABILITY_KINDS = ['gain', 'gainPerSuit', 'gainPerNeighborSuit', 'opponentsGain'] as const;
const SCORING_VARIANTS = ['guild', 'row', 'column', 'cross', 'distinct', 'missing', 'ifMissing', 'vial'] as const;

// Sample ability, scoring, discount and Moon icon from the id alone: deterministic, and every kind shows up across the 48 ids.
// The Suit a card mentions is usually one of its own Suits.
export function previewInfoOf(id: string): CardInfo {
  const market = adventurerById[id]?.market ?? (id.startsWith('daylight') ? 'daylight' : 'moonlit');
  const i = numberOf(id) - 1 + (market === 'daylight' ? 24 : 0);
  const own = previewSuitsOf(id);
  const suitFor = (salt: number): Suit => (i % 7 === 6 ? SUITS[(i * 5 + salt) % SUITS.length] : own[(i + salt) % own.length]);
  const resource = (['silver', 'charm'] as Resource[])[(i >> 1) % 2];
  const amount = 1 + (i % 3);
  const info: CardInfo = {};

  if (i % 5 !== 4) {
    const kind = ABILITY_KINDS[i % ABILITY_KINDS.length];
    info.ability = kind === 'gain' || kind === 'opponentsGain' ? { kind, resource, amount } : { kind, resource, amount, suit: suitFor(0) };
  }

  const points = 1 + (i % 4);
  const variant = SCORING_VARIANTS[(i * 3 + 1) % SCORING_VARIANTS.length];
  const scoring: ScoringInfo =
    variant === 'distinct'
      ? { kind: 'perDistinctSuit', points }
      : variant === 'missing'
        ? { kind: 'perMissingSuit', points }
        : variant === 'ifMissing'
          ? { kind: 'ifSuitMissing', points: points + 2, suit: suitFor(1) }
          : variant === 'vial'
            ? { kind: 'vial', capacity: 4 + (i % 3), pointsPerSilver: 1 + (i % 2) }
            : { kind: 'perSuit', points, suit: suitFor(1), scope: variant };
  info.scoring = scoring;

  if (i % 3 === 0) info.discount = { market: Math.floor(i / 3) % 2 === 0 ? 'moonlit' : 'daylight', amount: 1 + (i % 2) };
  if (i % 7 === 3) info.moonIcon = true;
  return info;
}

export function buildFixture(seatCount: number) {
  // ids 01-03 of each market are face up; everything after them is dealt to Guilds, alternating markets.
  const pool = Array.from({ length: 21 }, (_, i) => i + 4).flatMap((n) => {
    const two = String(n).padStart(2, '0');
    return [`moonlit-${two}`, `daylight-${two}`];
  });
  const guildOf = (size: number): Placement[] =>
    pool.splice(0, size).map((adventurerId, i) => {
      const cell = (i * 4) % (GUILD_SIZE * GUILD_SIZE); // 4 and 9 are coprime: distinct spots, scattered
      return { adventurerId, row: Math.floor(cell / GUILD_SIZE), col: cell % GUILD_SIZE };
    });

  const sizes = Array.from({ length: seatCount }, (_, i) => (i === 0 ? MY_GUILD_SIZE : OPPONENT_GUILD_SIZES[(i - 1) % OPPONENT_GUILD_SIZES.length]));
  const faceUp = (market: string) => [1, 2, 3].map((n) => `${market}-0${n}`);

  const view: TableView = {
    roomCode: 'ABC123',
    seats: Array.from({ length: seatCount }, (_, i) => ({ name: th.preview.seatName(i) })),
    you: 0,
    game: {
      markets: {
        moonlit: { faceUp: faceUp('moonlit'), deckCount: 15, discard: [] },
        daylight: { faceUp: faceUp('daylight'), deckCount: 14, discard: [] },
      },
      moon: 'moonlit',
      seats: sizes.map((size) => ({ guild: guildOf(size) })),
      activeSeat: 0,
      phase: 'playing',
    },
  };
  const resources = Array.from({ length: seatCount }, (_, i) => ({ silver: 3 + i * 2, charms: i % 3 }));
  return { view, suitsOf: previewSuitsOf, infoOf: previewInfoOf, resources };
}
