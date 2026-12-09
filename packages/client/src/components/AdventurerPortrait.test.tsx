import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ADVENTURERS, SUITS } from '@night-bazaar/engine';
import { AdventurerPortrait, hasPortrait } from './AdventurerPortrait.tsx';
import { SuitPortrait } from './SuitPortrait.tsx';

const theme = readFileSync(new URL('../theme.css', import.meta.url), 'utf8');
const tokens = new Set([...theme.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
const drawn = ADVENTURERS.filter((a) => hasPortrait(a.id));
const markup = (a: (typeof ADVENTURERS)[number]) => renderToStaticMarkup(<AdventurerPortrait def={a} />);

describe('adventurer portraits', () => {
  it('falls back to the portrait of the first Suit for an adventurer with no portrait yet', () => {
    const stranger = { ...ADVENTURERS[0], id: 'nobody-00' };
    expect(hasPortrait(stranger.id)).toBe(false);
    expect(markup(stranger)).toBe(renderToStaticMarkup(<SuitPortrait suit={stranger.suits![0]} market={stranger.market} />));
    expect(renderToStaticMarkup(<AdventurerPortrait def={{ id: 'nobody-00', market: 'daylight' }} />)).toBe(renderToStaticMarkup(<SuitPortrait market="daylight" />));
  });

  // The set lands one Suit at a time: a Suit is either not started or has all of its adventurers drawn.
  it.each(SUITS)('draws every adventurer whose first Suit is %s, or none of them yet', (suit) => {
    const ofSuit = ADVENTURERS.filter((a) => a.suits?.[0] === suit);
    const missing = ofSuit.filter((a) => !hasPortrait(a.id)).map((a) => a.id);
    expect(missing.length === 0 || missing.length === ofSuit.length, `missing: ${missing}`).toBe(true);
  });

  it('gives each drawn adventurer a portrait unlike every other and unlike the Suit portrait', () => {
    const seen = new Set(drawn.map(markup));
    expect(seen.size).toBe(drawn.length);
    for (const a of drawn) expect(markup(a), a.id).not.toBe(renderToStaticMarkup(<SuitPortrait suit={a.suits?.[0]} market={a.market} />));
  });

  it('draws with theme tokens only, on the backdrop of the first Suit, with no text and no duplicate ids', () => {
    for (const a of drawn) {
      const svg = markup(a);
      expect(svg, a.id).not.toMatch(/<text|<tspan/);
      expect(svg, a.id).toContain(`var(--suit-${a.suits![0]}-tint)`);
      for (const [, token] of svg.matchAll(/var\((--[\w-]+)\)/g)) expect(tokens.has(token), `${a.id} ${token}`).toBe(true);
      expect(svg.replace(/var\(--[\w-]+\)|url\(#[\w-]+\)/g, ''), a.id).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
      const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
      expect(new Set(ids).size, a.id).toBe(ids.length);
    }
  });
});
