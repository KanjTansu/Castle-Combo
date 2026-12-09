import { ADVENTURERS, SUITS, type AdventurerDef, type Effect, type Scoring, type Suit } from '@night-bazaar/engine';

// Development-only card catalog for ?preview, ?mock and ?gallery, in the engine's own format.
// The engine's sample entries stay exactly as they are; every other placeholder gets deterministic sample Suits,
// and most get an ability, a scoring condition, some a discount or a Moon icon, so every kind of card text shows up.

const ability = (k: number, own: Suit): Effect[] | undefined => {
  if (k % 6 === 5) return undefined;
  const options: Effect[][] = [
    [{ to: 'self', silver: 2 }],
    [{ to: 'self', charms: 1, per: { suit: own } }],
    [{ to: 'neighbor', silver: 2 }],
    [{ to: 'opponents', charms: 1 }],
    [{ to: 'self', silver: 1, per: { market: k % 2 ? 'daylight' : 'moonlit' } }],
    [{ to: 'self', silver: 1, per: { bottled: true } }],
    [{ to: 'self', silver: 1 }, { to: 'neighbor', charms: 1 }],
    [{ to: 'self', silver: 1, charms: 1 }],
  ];
  return options[k % options.length];
};

const scoring = (k: number, own: Suit, other: Suit): Scoring | undefined => {
  if (k % 7 === 6) return undefined;
  const options: Scoring[] = [
    { type: 'per', points: 2, suit: own },
    { type: 'per', points: 2, suit: own, area: 'row' },
    { type: 'per', points: 2, suit: other, area: 'column' },
    { type: 'per', points: 1, area: 'cross' },
    { type: 'distinct', points: 1 },
    { type: 'missing', points: 3, suit: other },
    { type: 'missing', points: 1 },
    { type: 'sets', points: 3, suits: [own, other] },
    { type: 'vial', capacity: 3 + (k % 3) },
  ];
  return options[k % options.length];
};

function sample(def: AdventurerDef, k: number): AdventurerDef {
  const own = SUITS[k % SUITS.length];
  const other = SUITS[(k + 2) % SUITS.length];
  const out: AdventurerDef = { ...def, suits: k % 3 === 0 ? [own, other] : [own] };
  const effects = ability(k, own);
  const condition = scoring(k, own, other);
  if (effects) out.ability = effects;
  if (condition) out.scoring = condition;
  if (k % 5 === 1) out.discount = { market: k % 2 ? 'moonlit' : 'daylight', amount: 1 + (k % 2) };
  if (k % 7 === 3) out.moon = k % 2 ? 'daylight' : 'moonlit';
  return out;
}

let k = 0;
export const sampleCatalog: AdventurerDef[] = ADVENTURERS.map((def) => (def.suits ? def : sample(def, k++)));
