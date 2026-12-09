import { describe, expect, it } from 'vitest';
import type { AbilityInfo, ScoringInfo } from './cardInfo.ts';
import { abilityTokens, discountTokens, fillTemplate, plainText, scoringTokens } from './cardText.ts';

describe('fillTemplate', () => {
  it('turns text slots into text and icon slots into tokens', () => {
    expect(fillTemplate('a {res} {n}', { res: { type: 'resource', resource: 'silver' }, n: 3 })).toEqual([
      { type: 'text', text: 'a ' },
      { type: 'resource', resource: 'silver' },
      { type: 'text', text: ' 3' },
    ]);
  });

  it('leaves an unknown placeholder as text and merges neighbouring text', () => {
    expect(fillTemplate('x {nope} y {n}', { n: 2 })).toEqual([{ type: 'text', text: 'x {nope} y 2' }]);
  });

  it('never makes an empty text token', () => {
    const tokens = fillTemplate('{moon}{n}', { moon: { type: 'moon' }, n: '' });
    expect(tokens).toEqual([{ type: 'moon' }]);
    expect(fillTemplate('', {})).toEqual([]);
  });
});

const silver = { type: 'resource', resource: 'silver' } as const;
const charm = { type: 'resource', resource: 'charm' } as const;
const seers = { type: 'suit', suit: 'seers' } as const;

describe('abilityTokens', () => {
  const cases: [AbilityInfo, unknown[], string][] = [
    [{ kind: 'gain', resource: 'silver', amount: 2 }, [{ type: 'text', text: 'ได้ ' }, silver, { type: 'text', text: ' 2' }], 'ได้ เหรียญเงิน 2'],
    [
      { kind: 'gainPerSuit', resource: 'charm', amount: 1, suit: 'seers' },
      [{ type: 'text', text: 'ได้ ' }, charm, { type: 'text', text: ' 1 ต่อ ' }, seers, { type: 'text', text: ' ทุกใบ' }],
      'ได้ เครื่องราง 1 ต่อ โหราจารย์ ทุกใบ',
    ],
    [
      { kind: 'gainPerNeighborSuit', resource: 'silver', amount: 1, suit: 'seers' },
      [{ type: 'text', text: 'ได้ ' }, silver, { type: 'text', text: ' 1 ต่อ ' }, seers, { type: 'text', text: ' ของเพื่อนบ้าน 1 ใบ' }],
      'ได้ เหรียญเงิน 1 ต่อ โหราจารย์ ของเพื่อนบ้าน 1 ใบ',
    ],
    [
      { kind: 'opponentsGain', resource: 'silver', amount: 3 },
      [{ type: 'text', text: 'ผู้เล่นอื่นทุกคนได้ ' }, silver, { type: 'text', text: ' 3' }],
      'ผู้เล่นอื่นทุกคนได้ เหรียญเงิน 3',
    ],
  ];
  it.each(cases)('%j', (info, tokens, sentence) => {
    expect(abilityTokens(info)).toEqual(tokens);
    expect(plainText(abilityTokens(info))).toBe(sentence);
  });
});

describe('scoringTokens', () => {
  const cases: [ScoringInfo, unknown[], string][] = [
    [
      { kind: 'perSuit', points: 2, suit: 'seers', scope: 'guild' },
      [{ type: 'text', text: 'ต่อ ' }, seers, { type: 'text', text: ' ทุกใบ' }],
      'ต่อ โหราจารย์ ทุกใบ',
    ],
    [
      { kind: 'perSuit', points: 2, suit: 'seers', scope: 'row' },
      [{ type: 'text', text: 'ต่อ ' }, seers, { type: 'text', text: ' ในแถว ' }, { type: 'grid', scope: 'row' }],
      'ต่อ โหราจารย์ ในแถว',
    ],
    [
      { kind: 'perSuit', points: 2, suit: 'seers', scope: 'column' },
      [{ type: 'text', text: 'ต่อ ' }, seers, { type: 'text', text: ' ในคอลัมน์ ' }, { type: 'grid', scope: 'column' }],
      'ต่อ โหราจารย์ ในคอลัมน์',
    ],
    [
      { kind: 'perSuit', points: 2, suit: 'seers', scope: 'cross' },
      [{ type: 'text', text: 'ต่อ ' }, seers, { type: 'text', text: ' แถวและคอลัมน์ ' }, { type: 'grid', scope: 'cross' }],
      'ต่อ โหราจารย์ แถวและคอลัมน์',
    ],
    [{ kind: 'perDistinctSuit', points: 1 }, [{ type: 'text', text: 'ต่ออาชีพที่ไม่ซ้ำกัน' }], 'ต่ออาชีพที่ไม่ซ้ำกัน'],
    [{ kind: 'perMissingSuit', points: 1 }, [{ type: 'text', text: 'ต่ออาชีพที่ไม่มีในกิลด์' }], 'ต่ออาชีพที่ไม่มีในกิลด์'],
    [
      { kind: 'ifSuitMissing', points: 4, suit: 'seers' },
      [{ type: 'text', text: 'ถ้าไม่มี ' }, seers, { type: 'text', text: ' ในกิลด์' }],
      'ถ้าไม่มี โหราจารย์ ในกิลด์',
    ],
    [
      { kind: 'vial', capacity: 5, pointsPerSilver: 2 },
      [{ type: 'text', text: 'เก็บ ' }, silver, { type: 'text', text: ' 5 ละ 2 แต้ม' }],
      'เก็บ เหรียญเงิน 5 ละ 2 แต้ม',
    ],
  ];
  it.each(cases)('%j', (info, tokens, sentence) => {
    expect(scoringTokens(info)).toEqual(tokens);
    expect(plainText(scoringTokens(info))).toBe(sentence);
  });
});

describe('discountTokens', () => {
  it('names the market and the amount', () => {
    const tokens = discountTokens({ market: 'moonlit', amount: 2 });
    expect(tokens).toEqual([{ type: 'text', text: 'แผงจันทรา ถูกลง 2' }]);
    expect(plainText(tokens)).toBe('แผงจันทรา ถูกลง 2');
  });
});

describe('no empty text tokens', () => {
  it('holds for every kind', () => {
    const all = [
      ...abilityTokens({ kind: 'gain', resource: 'charm', amount: 1 }),
      ...scoringTokens({ kind: 'perSuit', points: 1, suit: 'smiths', scope: 'cross' }),
      ...discountTokens({ market: 'daylight', amount: 1 }),
    ];
    for (const t of all) if (t.type === 'text') expect(t.text.length).toBeGreaterThan(0);
  });
});
