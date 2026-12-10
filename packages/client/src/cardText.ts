import type { Count, Effect, Market, Position, Scoring, Suit } from '@night-bazaar/engine';
import { th } from './th.ts';

// Pure: the engine's card data (Effect, Scoring, discount) becomes text and inline icon tokens, filled into the
// Thai templates in th.card. The drawn card is decorative; its screen-reader wording is th.cardLines.

export type Token =
  | { type: 'text'; text: string }
  | { type: 'resource'; resource: 'silver' | 'charm' }
  | { type: 'suit'; suit: Suit }
  | { type: 'grid'; scope: 'row' | 'column' | 'cross' }
  | { type: 'position'; position: Position }
  | { type: 'market'; market: Market }
  | { type: 'bottle' }
  | { type: 'kinds' }
  | { type: 'missing' }
  | { type: 'card' }
  | { type: 'discount' }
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

/** What is counted: an icon for a Suit, a market, a discount or Bottled curses; a card and coin for a cost limit; words for Guild cells. */
function countSlot(count: NonNullable<Effect['per']>): Slot {
  if ('suit' in count) return suitIcon(count.suit);
  if ('market' in count) return { type: 'market', market: count.market };
  if ('bottled' in count) return { type: 'bottle' };
  if ('discount' in count) return { type: 'discount' };
  if ('cells' in count) return th.card.cells[count.cells];
  const cost = { card: { type: 'card' } as const, res: silver };
  return 'costAtMost' in count ? fillTemplate(th.card.costAtMost, { ...cost, n: count.costAtMost }) : fillTemplate(th.card.costAtLeast, { ...cost, n: count.costAtLeast });
}

/** One ability part: who gains, Silver and/or Charms, and what it counts; or a fill of the Treasuries. */
export function effectTokens(effect: Effect): Token[] {
  if (effect.fill) return fillTemplate(th.card.fill, { res: silver, n: effect.fill });
  const parts = [
    effect.silver ? fillTemplate(th.card.gain, { res: silver, n: effect.silver }) : null,
    effect.charms ? fillTemplate(th.card.gain, { res: charm, n: effect.charms }) : null,
  ].filter((p): p is Token[] => p !== null);
  const gains = parts.flatMap((p, i) => (i === 0 ? p : [{ type: 'text', text: th.card.gainJoin } as Token, ...p]));
  // the second side of an OR reads as a continuation of the first
  const line = fillTemplate(effect.or === 1 ? th.card.or : th.card.effect[effect.to], { gains });
  if (!effect.per) return line;
  return fillTemplate('{line}{per}', { line, per: fillTemplate(effect.of ? th.card.perNeighbor : th.card.per, { count: countSlot(effect.per) }) });
}

export interface AbilityLine {
  tokens: Token[];
  /** a line holding only "or" / "and", between two Effects */
  joiner?: true;
}

/** One line per Effect, with a joiner line between two: "or" when the player picks one, "and" when both happen. */
export function abilityTokens(ability: Effect[] | undefined): AbilityLine[] {
  return (ability ?? []).flatMap((effect, i): AbilityLine[] => {
    // the joiner line says "or", so both sides of an OR are worded alike
    const line = { tokens: effectTokens(effect.or === 1 ? { ...effect, or: 0 } : effect) };
    return i === 0 ? [line] : [{ tokens: [{ type: 'text', text: effect.or === 1 ? th.card.orWord : th.card.andWord }], joiner: true }, line];
  });
}

/** The condition text of a scoring box; the points coin (or Treasury) is drawn separately. */
export function scoringTokens(scoring: Scoring): Token[] {
  const s = th.card.scoring;
  switch (scoring.type) {
    case 'per': {
      const { type, points, area, ...count } = scoring;
      return fillTemplate(s.per[area ?? 'guild'], {
        who: countSlot(count as Count),
        ...(area && { grid: { type: 'grid', scope: area } as const }),
      });
    }
    case 'cursed':
      return fillTemplate(s.cursed, { bottle: { type: 'bottle' } });
    case 'position':
      return fillTemplate(s.position, { grid: { type: 'position', position: scoring.position } });
    case 'distinct':
      return fillTemplate(scoring.area ? s.distinctArea : s.distinct, {
        kinds: { type: 'kinds' },
        ...(scoring.area && { grid: { type: 'grid', scope: scoring.area } as const }),
      });
    case 'missing':
      return scoring.suit ? fillTemplate(s.missingSuit, { suit: suitIcon(scoring.suit) }) : fillTemplate(s.missingAny, { missing: { type: 'missing' } });
    case 'sets':
      return fillTemplate(s.sets, { set: scoring.suits.map(suitIcon) });
    case 'treasury':
      return fillTemplate(s.treasury, { res: silver, n: scoring.points ?? 1 });
  }
}
