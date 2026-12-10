import { describe, expect, it } from 'vitest';
import type { Effect, Scoring } from '@night-bazaar/engine';
import { abilityTokens, effectTokens, fillTemplate, scoringTokens, type Token } from './cardText.ts';

const text = (t: string) => ({ type: 'text', text: t }) as const;
const silver = { type: 'resource', resource: 'silver' } as const;
const card = { type: 'card' } as const;
const charm = { type: 'resource', resource: 'charm' } as const;
const seers = { type: 'suit', suit: 'seers' } as const;
const hunters = { type: 'suit', suit: 'hunters' } as const;

describe('fillTemplate', () => {
  it('turns text slots into text and icon slots into tokens', () => {
    expect(fillTemplate('a {res} {n}', { res: silver, n: 3 })).toEqual([text('a '), silver, text(' 3')]);
  });

  it('splices a token list slot in place, merging text on both sides', () => {
    expect(fillTemplate('x {list} y', { list: [text('1'), seers, text('2')] })).toEqual([text('x 1'), seers, text('2 y')]);
  });

  it('leaves an unknown placeholder as text and merges neighbouring text', () => {
    expect(fillTemplate('x {nope} y {n}', { n: 2 })).toEqual([text('x {nope} y 2')]);
  });

  it('never makes an empty text token', () => {
    expect(fillTemplate('{moon}{n}', { moon: { type: 'moon' }, n: '' })).toEqual([{ type: 'moon' }]);
    expect(fillTemplate('', {})).toEqual([]);
  });
});

describe('effectTokens', () => {
  const cases: [Effect, Token[]][] = [
    [{ to: 'self', silver: 2 }, [text('ได้ '), silver, text(' 2')]],
    [{ to: 'self', charms: 1 }, [text('ได้ '), charm, text(' 1')]],
    [{ to: 'self', silver: 1, charms: 1 }, [text('ได้ '), silver, text(' 1 + '), charm, text(' 1')]],
    [{ to: 'neighbor', silver: 2 }, [text('เพื่อนบ้านได้ '), silver, text(' 2')]],
    [{ to: 'opponents', silver: 1 }, [text('คู่แข่งทุกคนได้ '), silver, text(' 1')]],
    [{ to: 'self', silver: 1, per: { suit: 'seers' } }, [text('ได้ '), silver, text(' 1 ต่อ '), seers]],
    [{ to: 'self', silver: 1, per: { market: 'daylight' } }, [text('ได้ '), silver, text(' 1 ต่อ '), { type: 'market', market: 'daylight' }]],
    [{ to: 'self', charms: 1, per: { bottled: true } }, [text('ได้ '), charm, text(' 1 ต่อ '), { type: 'bottle' }]],
    [{ to: 'self', silver: 1, per: { cells: 'empty' } }, [text('ได้ '), silver, text(' 1 ต่อ ช่องว่าง')]],
    [{ to: 'self', silver: 1, per: { cells: 'filled' } }, [text('ได้ '), silver, text(' 1 ต่อ ช่องที่มีการ์ด')]],
    [{ to: 'self', silver: 1, per: { costAtMost: 1 } }, [text('ได้ '), silver, text(' 1 ต่อ '), card, silver, text(' ≤ 1')]],
    [{ to: 'self', fill: 2 }, [text('เติม '), silver, text(' 2 ลงคลังทุกใบ')]],
    [{ to: 'self', charms: 1, per: { suit: 'seers' }, of: 'neighbor' }, [text('ได้ '), charm, text(' 1 ต่อ '), seers, text(' เพื่อนบ้าน')]],
    [{ to: 'self', silver: 1, per: { suit: 'seers' }, of: 'neighbor', or: 0 }, [text('ได้ '), silver, text(' 1 ต่อ '), seers, text(' เพื่อนบ้าน')]],
    [{ to: 'self', charms: 1, per: { suit: 'seers' }, of: 'neighbor', or: 1 }, [text('หรือ '), charm, text(' 1 ต่อ '), seers, text(' เพื่อนบ้าน')]],
  ];
  it.each(cases)('%j', (effect, tokens) => {
    expect(effectTokens(effect)).toEqual(tokens);
  });

  it('gives one line per Effect, with "and" between two that both happen', () => {
    const lines = abilityTokens([{ to: 'self', silver: 1 }, { to: 'neighbor', silver: 2 }]);
    expect(lines).toHaveLength(3);
    expect(lines[1]).toEqual({ tokens: [text('และ')], joiner: true });
    expect(lines[2].tokens[0]).toEqual(text('เพื่อนบ้านได้ '));
    expect(abilityTokens([{ to: 'self', silver: 1 }])).toHaveLength(1);
    expect(abilityTokens(undefined)).toEqual([]);
  });

  it('puts "or" on its own line between the two sides of an OR, worded alike', () => {
    const lines = abilityTokens([
      { to: 'self', silver: 1, or: 0 },
      { to: 'self', charms: 1, or: 1 },
    ]);
    expect(lines).toEqual([{ tokens: [text('ได้ '), silver, text(' 1')] }, { tokens: [text('หรือ')], joiner: true }, { tokens: [text('ได้ '), charm, text(' 1')] }]);
  });
});

describe('scoringTokens', () => {
  const grid = (scope: 'row' | 'column' | 'cross') => ({ type: 'grid', scope }) as const;
  const kinds = { type: 'kinds' } as const;
  const cases: [Scoring, Token[]][] = [
    [{ type: 'per', points: 2, suit: 'seers' }, [text('ต่อ '), seers]],
    [{ type: 'per', points: 2, suit: 'hunters', area: 'row' }, [text('ต่อ '), hunters, text(' '), grid('row')]],
    [{ type: 'per', points: 2, suit: 'seers', area: 'column' }, [text('ต่อ '), seers, text(' '), grid('column')]],
    [{ type: 'per', points: 2, suit: 'hunters', area: 'cross' }, [text('ต่อ '), hunters, text(' '), grid('cross')]],
    [{ type: 'per', points: 1, market: 'moonlit', area: 'cross' }, [text('ต่อ '), { type: 'market', market: 'moonlit' }, text(' '), grid('cross')]],
    [{ type: 'distinct', points: 1 }, [text('ต่อ '), kinds]],
    [{ type: 'distinct', points: 2, area: 'row' }, [text('ต่อ '), kinds, text(' '), grid('row')]],
    [{ type: 'distinct', points: 1, area: 'cross' }, [text('ต่อ '), kinds, text(' '), grid('cross')]],
    [{ type: 'missing', points: 1 }, [text('ต่อ '), { type: 'missing' }]],
    [{ type: 'missing', points: 4, suit: 'hunters' }, [text('ถ้าไม่มี '), hunters]],
    [{ type: 'sets', points: 4, suits: ['seers', 'hunters'] }, [text('ต่อ '), seers, hunters]],
    [{ type: 'sets', points: 3, suits: ['hunters', 'hunters'] }, [text('ต่อ '), hunters, hunters]],
    [{ type: 'treasury', capacity: 4 }, [silver, text(' ละ 1')]],
    [{ type: 'treasury', capacity: 4, points: 2 }, [silver, text(' ละ 2')]],
    [{ type: 'per', points: 2, bottled: true }, [text('ต่อ '), { type: 'bottle' }]],
    [{ type: 'per', points: 2, costAtLeast: 5 }, [text('ต่อ '), card, silver, text(' ≥ 5')]],
    [{ type: 'per', points: 2, costAtMost: 1 }, [text('ต่อ '), card, silver, text(' ≤ 1')]],
    [{ type: 'per', points: 2, discount: true }, [text('ต่อ '), { type: 'discount' }]],
    [{ type: 'cursed', points: 6 }, [text('ถ้ามี '), { type: 'bottle' }]],
    [{ type: 'position', points: 4, position: 'corner' }, [text('ถ้าอยู่ '), { type: 'position', position: 'corner' }]],
  ];
  it.each(cases)('%j', (scoring, tokens) => {
    expect(scoringTokens(scoring)).toEqual(tokens);
  });
});

describe('no empty text tokens', () => {
  it('holds for every kind', () => {
    const all = [
      ...effectTokens({ to: 'opponents', charms: 1, per: { market: 'moonlit' } }),
      ...scoringTokens({ type: 'per', points: 1, market: 'daylight', area: 'cross' }),
      ...scoringTokens({ type: 'distinct', points: 1, area: 'cross' }),
      ...scoringTokens({ type: 'sets', points: 1, suits: ['smiths', 'seers', 'smiths'] }),
    ];
    for (const t of all) if (t.type === 'text') expect(t.text.length).toBeGreaterThan(0);
  });
});
