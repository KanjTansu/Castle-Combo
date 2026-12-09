import type { ReactNode } from 'react';
import type { Suit } from '@night-bazaar/engine';
import { Backdrop, BottomFade, Cel, DETAIL, Glow, GroundShadow, Haft, Hand, Head, OUTLINE, Torso, circle, fill, solid, sparkle, stroke, type Expression, type PortraitParts, type Token } from '../SuitPortrait.tsx';

// Shared pieces for the 78 adventurer portraits, on top of the helpers of SuitPortrait.tsx and to the same brief
// (docs/art-direction.md). A portrait is a Scene holding one Figure (two for a pair), its raised arm and its prop.
// Hair and headwear are in head coordinates (face centred on (60, 44), ears at x 47.5 and 72.5) and go in the Figure's
// `back` (behind the face) or `front` (over it). Everything else is in frame coordinates (120x90).
// A mini card shows only x 23 to 97 of the frame, so whatever tells a character apart stays inside that band.

export { Cel, DETAIL, Glow, Haft, Hand, OUTLINE, circle, fill, solid, sparkle, stroke };
export type { PortraitParts, Token };

interface CelOptions {
  rim?: boolean;
  depth?: number;
  outline?: number;
  union?: boolean;
  transform?: string;
}
/** A cel-shaded piece whose clip id is the portrait's uid plus `key`; keys must differ within one portrait. */
export const cel = (u: string, key: string, d: string, color: Token, options?: CelOptions) => <Cel id={`${u}-${key}`} d={d} fill={color} {...options} />;

/** Backdrop of the first Suit, ground shadow, the figure(s), then the fade; `over` stays in front of the fade. */
export function Scene({ p, suit, children, over }: { p: PortraitParts; suit: Suit; children: ReactNode; over?: ReactNode }) {
  return (
    <>
      <Backdrop {...p} tint={suit} />
      <GroundShadow />
      {children}
      <BottomFade {...p} />
      {over}
    </>
  );
}

interface FigureProps {
  u: string;
  cloth: Token;
  skin: Token;
  face: Expression;
  /** head tilt in degrees; the shoulders `lean` the other way */
  tilt?: number;
  lean?: number;
  broad?: number;
  garment?: ReactNode;
  back?: ReactNode;
  front?: ReactNode;
}
/** Shoulders, garment and head, in the shared proportions. */
export function Figure({ u, cloth, skin, face, tilt = 4, lean = -3, broad, garment, back, front }: FigureProps) {
  return (
    <>
      <Torso uid={u} cloth={cloth} tilt={lean} broad={broad} />
      {garment}
      <Head uid={u} skin={skin} expression={face} tilt={tilt} back={back} front={front} />
    </>
  );
}

/**
 * A raised forearm on one side with the hand at (x, y): by default (88, 66) on the right and (32, 66) on the left.
 * The children are the prop, drawn in coordinates centred on the hand, under the hand.
 */
export function Raise(props: { u: string; side?: 'left' | 'right'; x?: number; y?: number; cloth: Token; skin: Token; children?: ReactNode; open?: boolean }) {
  const s = props.side === 'left' ? -1 : 1;
  const x = props.x ?? 60 + s * 28;
  const y = props.y ?? 66;
  const X = (d: number) => x + s * d;
  const key = `${props.u}-${props.side ?? 'right'}`;
  return (
    <>
      <Cel id={`${key}-sleeve`} d={`M${X(-13)} 92 C${X(-13)} ${y + 14} ${X(-9)} ${y + 6} ${X(-3)} ${y + 2} L${X(5)} ${y + 6} C${X(2)} ${y + 11} ${X(0)} ${y + 17} ${X(0)} 92 Z`} fill={props.cloth} rim />
      <g transform={`translate(${x} ${y})`}>{props.children}</g>
      {props.open ? <Palm id={`${key}-hand`} x={x} y={y} skin={props.skin} /> : <Hand id={`${key}-hand`} x={x} y={y + 0.5} skin={props.skin} />}
    </>
  );
}

/** An open hand, palm out: four fingers and a thumb over a round palm. */
export function Palm({ id, x, y, skin }: { id: string; x: number; y: number; skin: Token }) {
  const finger = (dx: number, top: number) => `M${x + dx - 1.7} ${y - 2} V${y + top} a1.7 1.7 0 0 1 3.4 0 V${y - 2} Z`;
  return (
    <>
      <Cel id={`${id}-f`} d={`${finger(-4.6, -9)} ${finger(-1.5, -11.5)} ${finger(1.7, -11)} ${finger(4.8, -8.5)} M${x - 7} ${y + 1} l-4 -3.4 a1.8 1.8 0 0 1 2.4 -2.6 l4 3.4 Z`} fill={skin} depth={1.2} union outline={1} />
      <Cel id={id} d={circle(x, y + 1.5, 6.6)} fill={skin} depth={1.8} />
    </>
  );
}

// ---------- Hair (head coordinates) ----------

export const hair = {
  /** back: two short side locks */
  locks: (c: Token) => <path d="M47 40 C44 48 45 55 49 58 L51 46 Z M73 40 C76 48 75 55 71 58 L69 46 Z" style={solid(c, DETAIL)} />,
  /** back: a close cap of hair behind the face */
  cap: (u: string, c: Token) => cel(u, 'haircap', 'M45 48 C43 33 51 26 60 26 C69 26 77 33 75 48 Z', c),
  /** back: a chin-length bob */
  bob: (u: string, c: Token) => cel(u, 'bob', 'M43 53 C41 34 49 26 60 26 C71 26 79 34 77 53 L71 53 L71 42 L49 42 L49 53 Z', c),
  /** back: long hair falling over both shoulders */
  long: (u: string, c: Token) => cel(u, 'long', 'M44 44 C41 30 50 24 60 24 C70 24 79 30 76 44 C78 54 79 62 82 69 L70 65 L70 46 L50 46 L50 65 L38 69 C41 62 42 54 44 44 Z', c),
  /** back: a cloud of curls */
  curls: (u: string, c: Token) => cel(u, 'curls', [circle(46, 35, 8), circle(53, 27, 9), circle(66, 26, 9), circle(75, 34, 8), circle(43, 46, 6.5), circle(77, 46, 6.5), circle(60, 22, 7.5)].join(' '), c, { union: true }),
  /** back: two round buns */
  buns: (u: string, c: Token) => cel(u, 'buns', `${circle(46, 29, 6.5)} ${circle(74, 29, 6.5)}`, c, { union: true, depth: 2 }),
  /** back: two beaded braids hanging past the jaw */
  braids: (u: string, c: Token) => cel(u, 'braids', [45, 75].map((x) => `${circle(x, 50, 3.2)} ${circle(x, 55.5, 3)} ${circle(x, 60.5, 2.8)} ${circle(x, 65, 2.5)}`).join(' '), c, { union: true, depth: 1.2 }),
  /** back: a ponytail swept out to the right */
  pony: (u: string, c: Token) => cel(u, 'pony', 'M68 27 C79 20 91 27 89 40 C88 49 84 54 79 57 C82 48 80 40 73 35 Z', c, { depth: 2 }),
  /** back: tufts over each ear, for a bald crown */
  tufts: (u: string, c: Token) => cel(u, 'tufts', [circle(45.5, 39, 5), circle(44, 46, 4.5), circle(74.5, 39, 5), circle(76, 46, 4.5)].join(' '), c, { union: true, depth: 1.5 }),
  /** front: a tousled fringe */
  fringe: (u: string, c: Token) => cel(u, 'fringe', 'M47 43 C44 30 52 25 60 25 C70 25 77 31 73.5 44 C71 37 67 35 62 36.5 C57 33.5 51 36.5 47 43 Z', c, { rim: true }),
  /** front: a centre parting */
  parted: (u: string, c: Token) => cel(u, 'parted', 'M47 42 C46 32 52 28 60 28 C68 28 74 32 73 42 C69 37 64 35 60 37 C56 35 51 37 47 42 Z', c, { rim: true }),
  /** front: a fringe swept to one side */
  sweep: (u: string, c: Token) => cel(u, 'sweep', 'M46.5 43 C45 31 52 25 61 25 C70 25 76 31 73.5 42 C66 40 56 36 52 32 C51 37 49 41 46.5 43 Z', c, { rim: true }),
  /** front: short spikes */
  spikes: (u: string, c: Token) => cel(u, 'spikes', 'M46.5 43 C45 34 46 28 49 23 L53 29 L57 19 L61 28 L66 19 L68 28 L74 24 C75 32 75 38 73.5 43 C70 38 66 36 60 36 C54 36 50 38 46.5 43 Z', c, { rim: true }),
  /** front: a straight bowl cut */
  bowl: (u: string, c: Token) => cel(u, 'bowl', 'M45.5 44 C43 30 51 24 60 24 C69 24 77 30 74.5 44 L72 39 H48 Z', c, { rim: true }),
  /** front: a topknot */
  knot: (u: string, c: Token) => cel(u, 'knot', circle(60, 22.5, 5.5), c, { depth: 1.5 }),
  /** front: a tall quiff rolled forward */
  quiff: (u: string, c: Token) => cel(u, 'quiff', 'M47 42 C45 32 48 22 58 18 C68 14 78 20 76 30 C75 35 74 39 73.5 42 C70 36 64 34 58 35 C53 36 49 39 47 42 Z', c, { rim: true }),
  /** front: stubble shading over shaved sides */
  shaved: () => <path d="M47.5 42 C47 34 51 30 55 29 L55 38 Z M72.5 42 C73 34 69 30 65 29 L65 38 Z" style={fill('shade')} />,
  /** front: a short beard along the jaw */
  beard: (u: string, c: Token) => cel(u, 'beard', 'M47.6 48 C48 58 54 62.5 60 62.5 C66 62.5 72 58 72.4 48 C70 54 66 57.5 60 57.5 C54 57.5 50 54 47.6 48 Z', c, { depth: 1.5 }),
  /** front: a long pointed beard */
  longBeard: (u: string, c: Token) => cel(u, 'beard', 'M47.6 48 C48 60 53 70 60 77 C67 70 72 60 72.4 48 C70 54 66 57.5 60 57.5 C54 57.5 50 54 47.6 48 Z', c, { depth: 2 }),
  /** front: a broad bushy beard */
  bigBeard: (u: string, c: Token) => cel(u, 'beard', 'M46 46 C40 60 49 73 60 75 C71 73 80 60 74 46 C71 54 66 57.5 60 57.5 C54 57.5 49 54 46 46 Z', c, { depth: 2.5 }),
  /** front: a moustache; `wide` for a handlebar */
  moustache: (c: Token, wide = false) => <path d={wide ? 'M50 52.5 Q55 47 60 49.8 Q65 47 70 52.5 Q64 51.6 60 51 Q56 51.6 50 52.5 Z' : 'M54 51 Q57 47.8 60 49.8 Q63 47.8 66 51 Q63 51.3 60 50.8 Q57 51.3 54 51 Z'} style={solid(c, 1)} />,
};

// ---------- Headwear (head coordinates, in `front` unless noted) ----------

const DOME = 'M46 42 C44 29 51 23 60 23 C69 23 76 29 74 42 C69 37 65 35 60 35 C55 35 51 37 46 42 Z';
const folds = (d: string) => <path d={d} style={stroke('rim', DETAIL, { strokeOpacity: 0.6 })} />;

export const wear = {
  /** a close wrap or cap over the forehead */
  dome: (u: string, c: Token) => cel(u, 'dome', DOME, c, { rim: true }),
  /** a tall twisted knot above the wrap (the Seers silhouette); draw before `dome` */
  twist: (u: string, c: Token) => (
    <>
      {cel(u, 'twist', 'M54 30 C52 18 58 8 70 2 C68 10 70 18 66 30 Z', c, { rim: true })}
      {folds('M57 24 C60 20 63 18 67 17 M56 18 C59 13 62 10 66 8')}
    </>
  ),
  /** a full round turban */
  turban: (u: string, c: Token) => (
    <>
      {cel(u, 'turban', 'M44 41 C39 26 49 16 60 16 C71 16 81 26 76 41 C70 36 65 34.5 60 34.5 C55 34.5 50 36 44 41 Z', c, { rim: true })}
      {folds('M47 31 C54 23 65 21 74 27 M45.5 37 C54 29 67 28 75.5 33')}
    </>
  ),
  /** back: the hood behind the head; `peak` gives it a pointed tip that falls to the right */
  hoodBack: (u: string, c: Token, peak = false) =>
    cel(u, 'hoodback', peak ? 'M42 62 C35 40 43 23 55 18 C60 12 67 8 74 8 C70 12 69 16 69 20 C80 27 84 42 78 62 Z' : 'M42 62 C35 38 45 19 60 19 C75 19 85 38 78 62 Z', c),
  /** the hood's rim over the forehead */
  hoodFront: (u: string, c: Token) => cel(u, 'hoodfront', 'M44.5 47 C43 31 51 23.5 60 23.5 C69 23.5 77 31 75.5 47 C73 36 67 31 60 31 C53 31 47 36 44.5 47 Z', c, { rim: true }),
  /** a conical reed hat (the Hunters silhouette), level, with a coloured band */
  cone: (u: string, c: Token, band: Token) => (
    <>
      {cel(u, 'cone', 'M32 37 L60 11 L88 37 Q60 43.5 32 37 Z', c, { rim: true })}
      <path d="M45 33 L60 12 L75 33 M54 36 L60 12 L66 36" style={stroke('daylight-mid', DETAIL)} />
      <path d="M34.5 36.4 Q60 42.5 85.5 36.4 L83.5 33.6 Q60 39 36.5 33.6 Z" style={solid(band, 1)} />
    </>
  ),
  /** a wide flat travelling hat, a shallow disc */
  disc: (u: string, c: Token) => (
    <>
      {cel(u, 'disc', 'M27 36 Q60 15 93 36 Q60 42.5 27 36 Z', c, { rim: true })}
      <path d="M44 31 Q60 23 76 31 M36 35 Q60 26 84 35" style={stroke('daylight-mid', DETAIL)} />
    </>
  ),
  /** a round crown on a wide brim */
  brim: (u: string, c: Token, band: Token) => (
    <>
      {cel(u, 'brim', 'M34 33.5 C44 28 76 28 86 33.5 C78 39 42 39 34 33.5 Z', c, { depth: 2 })}
      {cel(u, 'crown', 'M48.5 32 C48 20 52 17 60 17 C68 17 72 20 71.5 32 Q60 29.5 48.5 32 Z', c, { rim: true })}
      <path d="M48.6 29.4 Q60 26.9 71.4 29.4" style={stroke('ink', 4)} />
      <path d="M48.6 29.4 Q60 26.9 71.4 29.4" style={stroke(band, 2.2)} />
    </>
  ),
  /** a tall pointed hat whose tip bends over to the right */
  pointed: (u: string, c: Token) => (
    <>
      {cel(u, 'pbrim', 'M37 33.5 C46 28 74 28 83 33.5 C75 38.5 45 38.5 37 33.5 Z', c, { depth: 2 })}
      {cel(u, 'pcone', 'M49 32 C52 20 56 10 66 3 C70 1 75 3 77 8 C72 7 69 10 68.5 14 C69 20 70 26 71 32 Q60 29.5 49 32 Z', c, { rim: true })}
    </>
  ),
  /** a short flat-topped cap with a tassel */
  fez: (u: string, c: Token, tassel: Token) => (
    <>
      {cel(u, 'fez', 'M49.5 34 L52.5 18.5 H67.5 L70.5 34 Q60 31 49.5 34 Z', c, { rim: true })}
      <path d="M60 18.5 Q68 16 72 23 V29" style={stroke('ink', DETAIL)} />
      <path d="M70.6 28 h2.8 l0.8 6 h-4.4 Z" style={solid(tassel, 1)} />
    </>
  ),
  /** a tall court hat with a gold band */
  tall: (u: string, c: Token) => (
    <>
      {cel(u, 'tall', 'M49.5 34 L47.5 11 Q60 6.5 72.5 11 L70.5 34 Q60 31 49.5 34 Z', c, { rim: true })}
      <path d="M49 28.6 Q60 25.6 71 28.6" style={stroke('ink', 4.4)} />
      <path d="M49 28.6 Q60 25.6 71 28.6" style={stroke('gold', 2.6)} />
    </>
  ),
  /** a soft cap with a visor to the left */
  visor: (u: string, c: Token) => (
    <>
      {cel(u, 'visor', 'M48 40 C41 38.5 35 40.5 31 45 C38 47 45 45 50 41.5 Z', c, { depth: 1.5 })}
      {cel(u, 'dome', DOME, c, { rim: true })}
      <circle cx="60" cy="23.5" r="1.8" style={solid(c, 1)} />
    </>
  ),
  /** a floppy beret that droops to the right */
  beret: (u: string, c: Token) => (
    <>
      {cel(u, 'beret', 'M44 37 C40 24 52 17 63 18 C76 19 85 27 81 37 C72 33 56 33 44 37 Z', c, { rim: true })}
      <path d="M61 18 q1 -4 4 -5" style={stroke('ink', OUTLINE)} />
    </>
  ),
  /** a cloth headband across the forehead */
  band: (c: Token) => <path d="M46.6 38.5 Q60 32.5 73.4 38.5 L73.6 42 Q60 36 46.4 42 Z" style={solid(c, DETAIL)} />,
  /** a knotted bandana with its tails out to the left (the Smiths silhouette) */
  bandana: (u: string, c: Token) => (
    <>
      {cel(u, 'tails', 'M47 33 L36 26 L38 33 Z M47 35 L35 38 L41 41 Z', c, { depth: 1.2 })}
      {cel(u, 'bandana', 'M46 41 C45 30 52 25 60 25 C68 25 75 30 74 41 C68 36 52 36 46 41 Z', c, { rim: true })}
      <circle cx="46.5" cy="34" r="2.4" style={solid(c, 1.2)} />
    </>
  ),
  /** an open-faced helmet; `brim` makes it a kettle hat */
  helm: (u: string, c: Token, brim = false) => (
    <>
      {cel(u, 'helm', 'M45.5 43 C43 28 51 21.5 60 21.5 C69 21.5 77 28 74.5 43 C70 38 65 36.5 60 36.5 C55 36.5 50 38 45.5 43 Z', c, { rim: true })}
      {brim && cel(u, 'helmbrim', 'M38 37.5 Q60 29.5 82 37.5 Q60 41.5 38 37.5 Z', c, { depth: 1.5 })}
      {!brim && <path d="M58.6 36 h2.8 v7 h-2.8 Z" style={solid(c, DETAIL)} />}
      <path d="M60 22 V30" style={stroke('ink', DETAIL)} />
    </>
  ),
  /** a plume standing on the crown, curling to the right */
  plume: (u: string, c: Token, key = 'plume') => cel(u, key, 'M58 23 C52 12 58 2 69 -2 C74 6 72 16 64 23 Z', c, { rim: true }),
  /** a gold crown of three points */
  crown: (u: string, c: Token) => cel(u, 'crown', 'M48 34 L46 19 L53 27 L60 14 L67 27 L74 19 L72 34 Q60 30.5 48 34 Z', c, { rim: true }),
  /** a fur hat */
  fur: (u: string, c: Token) => cel(u, 'fur', [circle(48, 34, 5.5), circle(53, 28, 6), circle(60, 25.5, 6.5), circle(67, 28, 6), circle(72, 34, 5.5), circle(60, 32, 6)].join(' '), c, { union: true }),
  /** back: a headscarf around the head; pair with `dome` and `chinKnot` */
  scarfBack: (u: string, c: Token) => cel(u, 'scarfback', 'M44 52 C40 30 50 22 60 22 C70 22 80 30 76 52 L71 59 L49 59 Z', c),
  chinKnot: (c: Token) => <path d="M60 59 L53 63 L55 57.5 Z M60 59 L67 63 L65 57.5 Z" style={solid(c, DETAIL)} />,
  /** brass goggles pushed up on the forehead (the Alchemists mark) */
  goggles: (lens: Token) => (
    <>
      <path d="M45 34 L75 34" style={stroke('ink', 2.6)} />
      {[54, 66].map((x) => (
        <g key={x}>
          <circle cx={x} cy="33.5" r="4.4" style={solid('gold', 1.5)} />
          <circle cx={x} cy="33.5" r="2.6" style={solid(lens, 1)} />
          <circle cx={x - 1} cy="32.5" r="0.8" style={fill('specular')} />
        </g>
      ))}
    </>
  ),
  /** round spectacles */
  glasses: () => (
    <>
      <circle cx="55" cy="45" r="3.6" style={{ ...stroke('ink', 1), fill: 'var(--specular)', fillOpacity: 0.3 }} />
      <circle cx="65" cy="45" r="3.6" style={{ ...stroke('ink', 1), fill: 'var(--specular)', fillOpacity: 0.3 }} />
      <path d="M58.6 45 h2.8" style={stroke('ink', 1)} />
    </>
  ),
  /** a feather rising from (x, y), turned by `angle` degrees */
  feather: (c: Token, x: number, y: number, angle = 0) => (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d="M0 0 C-5 -7 -3.5 -16 2 -21 C6 -15 5.5 -6 0 0 Z" style={solid(c, DETAIL)} />
      <path d="M0 0 L1.6 -17" style={stroke('ink', 0.8)} />
    </g>
  ),
  /** a small gold crescent pin at (x, y) */
  crescent: (x: number, y: number, c: Token = 'gold') => (
    <>
      <path d={`M${x} ${y} a3.4 3.4 0 1 0 5.5 3.6 a2.6 2.6 0 1 1 -5.5 -3.6 Z`} style={solid(c, 1)} />
      <circle cx={x + 1.5} cy={y + 1.5} r="0.7" style={fill('specular')} />
    </>
  ),
  /** a long beaded earring on the right ear */
  earring: (c: Token) => (
    <>
      <path d="M72.5 48 L73 60" style={stroke('ink', 1)} />
      <circle cx="72.7" cy="52" r="1.4" style={solid('gold', 0.8)} />
      <circle cx="72.8" cy="56" r="1.4" style={solid(c, 0.8)} />
      <circle cx="73" cy="60.5" r="1.9" style={solid('gold', 0.8)} />
    </>
  ),
};

// ---------- Garments (frame coordinates, over the Torso) ----------

export const garb = {
  /** an open collar showing skin */
  open: (u: string, skin: Token) => cel(u, 'collar', 'M48 64 C52 70 56 76 60 80 C64 76 68 70 72 64 C66 66 54 66 48 64 Z', skin, { depth: 2 }),
  /** coat lapels over the Suit cloth */
  lapels: (u: string, c: Token) => cel(u, 'lapel', 'M46 64 L56 66 L60 84 L50 90 L40 90 Z M74 64 L64 66 L60 84 L70 90 L80 90 Z', c, { depth: 2 }),
  /** a high folded collar */
  high: (u: string, c: Token) => cel(u, 'collar', 'M47 62 C50 58 54 58 56 62 L60 70 L64 62 C66 58 70 58 73 62 L70 70 C64 74 56 74 50 70 Z', c, { depth: 2 }),
  /** a work apron with its neck strap (the Smiths mark) */
  apron: (u: string, c: Token) => (
    <>
      <path d="M50 66 L56 58 M70 66 L64 58" style={stroke('ink', 2.4)} />
      {cel(u, 'apron', 'M46 66 L74 66 L80 90 L40 90 Z', c, { rim: true, depth: 2 })}
    </>
  ),
  /** a strap across the chest, from the left shoulder down to the right */
  strap: (c: Token) => (
    <>
      <path d="M38 68 L82 90" style={stroke('ink', 5.5)} />
      <path d="M38 68 L82 90" style={stroke(c, 3.5)} />
    </>
  ),
  /** a scarf wound round the neck */
  scarf: (u: string, c: Token) => cel(u, 'scarf', 'M47 60 C54 66 66 66 73 60 L75 67 C65 73 55 73 45 67 Z', c, { rim: true }),
  /** a plated pad on the left shoulder (the Mercenaries mark) */
  pad: (u: string, c: Token) => (
    <>
      {cel(u, 'pad', 'M14 80 C14 70 24 63 36 63 L41 73 C32 73 24 77 19 85 Z', c, { rim: true, transform: 'translate(5 7)' })}
      <circle cx="32" cy="77" r="1.3" style={solid('silver', 0.8)} />
      <circle cx="40" cy="75" r="1.3" style={solid('silver', 0.8)} />
    </>
  ),
  /** a fur collar round the neck */
  ruff: (u: string, c: Token) => cel(u, 'ruff', [circle(43, 68, 6), circle(51, 71.5, 6), circle(60, 72.5, 6), circle(69, 71.5, 6), circle(77, 68, 6)].join(' '), c, { union: true, depth: 2 }),
  /** a string of beads; `c` alternates with gold */
  beads: (c: Token) => (
    <>
      {[48, 52.5, 57.5, 62.5, 67.5, 72].map((x, i) => (
        <circle key={x} cx={x} cy={66 + 5.5 * Math.sin(((x - 48) / 24) * Math.PI)} r="1.9" style={solid(i % 2 ? 'gold' : c, 0.8)} />
      ))}
    </>
  ),
  /** small sparkles scattered on the left of the robe */
  stars: () => (
    <g style={fill('specular', 0.9)}>
      <path d={sparkle(32, 80, 1.8)} />
      <path d={sparkle(41, 72, 1.4)} />
      <path d={sparkle(24, 88, 1.4)} />
    </g>
  ),
};

// ---------- Props (coordinates of the caller) ----------

/** A round-bellied bottle standing on (x, y): neck, cork, liquid and a highlight. `r` is the belly radius. */
export function Bottle({ u, k = 'bottle', x = 0, y = 0, r = 7, glass, liquid, cork = 'hair-brown' }: { u: string; k?: string; x?: number; y?: number; r?: number; glass: Token; liquid: Token; cork?: Token }) {
  const cy = y - r;
  const n = r * 0.32;
  return (
    <>
      <Cel id={`${u}-${k}`} d={`M${x - n} ${cy - r * 1.75} H${x + n} V${cy - r * 0.9} A${r} ${r} 0 1 1 ${x - n} ${cy - r * 0.9} Z`} fill={glass} depth={2} />
      <path d={`M${x - r * 0.92} ${cy + r * 0.3} A${r * 0.94} ${r * 0.94} 0 0 0 ${x + r * 0.92} ${cy + r * 0.3} Z`} style={solid(liquid, DETAIL)} />
      <rect x={x - n - 1} y={cy - r * 2.05} width={2 * n + 2} height={r * 0.4} rx="1.2" style={solid(cork, DETAIL)} />
      <ellipse cx={x - r * 0.5} cy={cy - r * 0.2} rx={r * 0.16} ry={r * 0.32} transform={`rotate(25 ${x - r * 0.5} ${cy - r * 0.2})`} style={fill('specular')} />
    </>
  );
}

/** A glowing ball centred on (x, y). */
export function Orb({ u, k = 'orb', x = 0, y = 0, r = 7, color, glow = 'lantern-glow' }: { u: string; k?: string; x?: number; y?: number; r?: number; color: Token; glow?: Token }) {
  return (
    <>
      <Glow id={`${u}-${k}-glow`} x={x} y={y} r={r * 2.1} color={glow} />
      <Cel id={`${u}-${k}`} d={circle(x, y, r)} fill={color} depth={r * 0.3} />
      <ellipse cx={x - r * 0.4} cy={y - r * 0.4} rx={r * 0.18} ry={r * 0.32} transform={`rotate(30 ${x - r * 0.4} ${y - r * 0.4})`} style={fill('specular')} />
    </>
  );
}

/** A star of five points centred on (x, y). */
export function star(x: number, y: number, r: number) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const k = i % 2 ? r * 0.45 : r;
    return `${(x + k * Math.cos(a)).toFixed(2)} ${(y + k * Math.sin(a)).toFixed(2)}`;
  });
  return `M${pts.join(' L')} Z`;
}

/** A crescent moon centred on (x, y), horns to the right, `r` its outer radius. */
export const crescent = (x: number, y: number, r: number) => `M${x + r * 0.5} ${y - r * 0.87} A${r} ${r} 0 1 0 ${x + r * 0.5} ${y + r * 0.87} A${r * 0.75} ${r * 0.75} 0 1 1 ${x + r * 0.5} ${y - r * 0.87} Z`;
