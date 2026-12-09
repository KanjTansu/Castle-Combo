import type { Market } from '@night-bazaar/engine';
import type { Suit } from './suits.ts';

// shortcut: a display-only stand-in until tickets 06, 07 and 13 define the engine's ability and scoring data;
// then an adapter maps the engine's data to these shapes. Only the dev ?preview fixture produces them today.

export type Resource = 'silver' | 'charm';

export type AbilityInfo =
  | { kind: 'gain'; resource: Resource; amount: number }
  | { kind: 'gainPerSuit'; resource: Resource; amount: number; suit: Suit }
  | { kind: 'gainPerNeighborSuit'; resource: Resource; amount: number; suit: Suit }
  | { kind: 'opponentsGain'; resource: Resource; amount: number };

export type ScoringInfo =
  | { kind: 'perSuit'; points: number; suit: Suit; scope: 'guild' | 'row' | 'column' | 'cross' }
  | { kind: 'perDistinctSuit'; points: number }
  | { kind: 'perMissingSuit'; points: number }
  | { kind: 'ifSuitMissing'; points: number; suit: Suit }
  | { kind: 'vial'; capacity: number; pointsPerSilver: number };

export interface CardInfo {
  ability?: AbilityInfo;
  scoring?: ScoringInfo;
  discount?: { market: Market; amount: number };
  moonIcon?: boolean;
}
