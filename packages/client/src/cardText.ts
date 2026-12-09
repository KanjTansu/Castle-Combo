import type { Effect, Market, Scoring, Suit } from '@night-bazaar/engine';
import { th } from './th.ts';

// Pure: the engine's card data (Effect, Scoring, discount) becomes text and inline icon tokens, filled into the
// Thai templates in th.card. The drawn card is decorative; its screen-reader wording is th.cardLines.

export type Token =
  | { type: 'text'; text: string }
  | { type: 'resource'; resource: 'silver' | 'charm' }
  | { type: 'suit'; suit: Suit }
  | { type: 'grid'; scope: 'row' | 'column' | 'cross' }
  | { type: 'market'; market: Market }
  | { type: 'bottle' }
  | { type: 'moon' };

type Icon = Exclude<Token, { type: 'text' }>;
type Slot = string | number | Icon | Token[];

/** Fills `{name}` placeholders: strings and numbers become text, icons stay icons, token lists are spliced in; unknown names stay as written. */
export function fillTemplate(template: string, slots: Record<string, Slot>): Token[] {
  const out: Token[] = [];
  const push = (token: Token) => {
    if (token.type !== 'text') return void out.push(token);
    if (token.text === '') return;
    const last = out[out.length - 1];
    if (last?.type === 'text') out[out.length - 1] = { type: 'text', text: last.text + token.text };
    else out.push({ ...token });
  };
  for (const part of template.split(/(\{\w+\})/)) {
    const name = /^\{(\w+)\}$/.exec(part)?.[1];
    if (name === undefined || !Object.hasOwn(slots, name)) push({ type: 'text', text: part });
    else {
      const slot = slots[name];
      if (Array.isArray(slot)) slot.forEach(push);
      else if (typeof slot === 'object') push(slot);
      else push({ type: 'text', text: String(slot) });
    }
  }
  return out;
}

const silver: Icon = { type: 'resource', resource: 'silver' };
const charm: Icon = { type: 'resource', resource: 'charm' };
const suitIcon = (suit: Suit): Icon => ({ type: 'suit', suit });

/** One ability part: who gains, Silver and/or Charms, and what it counts. */
export function effectTokens(effect: Effect): Token[] {
  const parts = [
    effect.silver ? fillTemplate(th.card.gain, { res: silver, n: effect.silver }) : null,
    effect.charms ? fillTemplate(th.card.gain, { res: charm, n: effect.charms }) : null,
  ].filter((p): p is Token[] => p !== null);
  const gains = parts.flatMap((p, i) => (i === 0 ? p : [{ type: 'text', text: th.card.gainJoin } as Token, ...p]));
  const line = fillTemplate(th.card.effect[effect.to], { gains });
  if (!effect.per) return line;
  const count: Icon = 'suit' in effect.per ? suitIcon(effect.per.suit) : 'market' in effect.per ? { type: 'market', market: effect.per.market } : { type: 'bottle' };
  return fillTemplate('{line}{per}', { line, per: fillTemplate(th.card.per, { count }) });
}

/** One line per Effect. */
export function abilityTokens(ability: Effect[] | undefined): Token[][] {
  return (ability ?? []).map(effectTokens);
}

/** The condition text of a scoring box; the points coin (or Vial) is drawn separately. */
export function scoringTokens(scoring: Scoring): Token[] {
  const s = th.card.scoring;
  switch (scoring.type) {
    case 'per':
      return fillTemplate(s.per[scoring.area ?? 'guild'], {
        who: scoring.suit ? suitIcon(scoring.suit) : s.anyone,
        ...(scoring.area && { grid: { type: 'grid', scope: scoring.area } as const }),
      });
    case 'distinct':
      return fillTemplate(s.distinct, {});
    case 'missing':
      return scoring.suit ? fillTemplate(s.missingSuit, { suit: suitIcon(scoring.suit) }) : fillTemplate(s.missingAny, {});
    case 'sets':
      return fillTemplate(s.sets, { set: scoring.suits.map(suitIcon) });
    case 'vial':
      return fillTemplate(s.vial, { res: silver, cap: scoring.capacity });
  }
}

export function discountTokens(discount: { market: Market; amount: number }): Token[] {
  return fillTemplate(th.card.discount, { icon: { type: 'market', market: discount.market }, market: th.markets[discount.market], n: discount.amount });
}
