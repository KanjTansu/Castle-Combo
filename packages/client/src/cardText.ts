import type { Market } from '@night-bazaar/engine';
import type { AbilityInfo, Resource, ScoringInfo } from './cardInfo.ts';
import type { Suit } from './suits.ts';
import { th } from './th.ts';

// Pure: card text templates (th.card) become a list of text and icon tokens, and a plain Thai sentence for screen readers.

export type Token =
  | { type: 'text'; text: string }
  | { type: 'resource'; resource: Resource }
  | { type: 'suit'; suit: Suit }
  | { type: 'grid'; scope: 'row' | 'column' | 'cross' }
  | { type: 'moon' };

type Slot = string | number | Exclude<Token, { type: 'text' }>;

/** Fills `{name}` placeholders: strings and numbers become text, icon tokens stay icons, unknown names stay as written. */
export function fillTemplate(template: string, slots: Record<string, Slot>): Token[] {
  const out: Token[] = [];
  const pushText = (text: string) => {
    if (text === '') return;
    const last = out[out.length - 1];
    if (last?.type === 'text') last.text += text;
    else out.push({ type: 'text', text });
  };
  for (const part of template.split(/(\{\w+\})/)) {
    const name = /^\{(\w+)\}$/.exec(part)?.[1];
    if (name === undefined || !Object.hasOwn(slots, name)) pushText(part);
    else {
      const slot = slots[name];
      if (typeof slot === 'object') out.push(slot);
      else pushText(String(slot));
    }
  }
  return out;
}

const resourceToken = (resource: Resource) => ({ type: 'resource', resource }) as const;
const suitToken = (suit: Suit) => ({ type: 'suit', suit }) as const;

export function abilityTokens(info: AbilityInfo): Token[] {
  const base = { res: resourceToken(info.resource), n: info.amount };
  switch (info.kind) {
    case 'gain':
    case 'opponentsGain':
      return fillTemplate(th.card.ability[info.kind], base);
    case 'gainPerSuit':
    case 'gainPerNeighborSuit':
      return fillTemplate(th.card.ability[info.kind], { ...base, suit: suitToken(info.suit) });
  }
}

/** The condition text of a scoring box; the points coin is drawn separately. */
export function scoringTokens(info: ScoringInfo): Token[] {
  switch (info.kind) {
    case 'perSuit':
      return fillTemplate(th.card.scoring.perSuit[info.scope], {
        suit: suitToken(info.suit),
        ...(info.scope !== 'guild' && { grid: { type: 'grid', scope: info.scope } as const }),
      });
    case 'perDistinctSuit':
    case 'perMissingSuit':
      return fillTemplate(th.card.scoring[info.kind], {});
    case 'ifSuitMissing':
      return fillTemplate(th.card.scoring.ifSuitMissing, { suit: suitToken(info.suit) });
    case 'vial':
      return fillTemplate(th.card.scoring.vial, { res: resourceToken('silver'), cap: info.capacity, n: info.pointsPerSilver });
  }
}

export function discountTokens(info: { market: Market; amount: number }): Token[] {
  return fillTemplate(th.card.discount, { moon: { type: 'moon' }, market: th.markets[info.market], n: info.amount });
}

/** The same content as one Thai sentence, icons replaced by their names. The grid glyph only decorates, so it adds no words. */
export function plainText(tokens: Token[]): string {
  return tokens
    .map((t) => {
      switch (t.type) {
        case 'text':
          return t.text;
        case 'resource':
          return t.resource === 'silver' ? th.table.silver : th.table.charms;
        case 'suit':
          return th.suits[t.suit];
        case 'grid':
          return '';
        case 'moon':
          return th.table.moon;
      }
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}
