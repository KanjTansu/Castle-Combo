import { useId, type CSSProperties, type ReactNode } from 'react';
import type { Market } from '@night-bazaar/engine';
import type { Suit } from '@night-bazaar/engine';

// Original Night Bazaar portraits, built to docs/art-direction.md.
// Shared frame: viewBox 120x90. Backdrop (Suit tint, lantern string, awning), then a bust with its
// head centred at (60, 44), shoulders from y=62 to the bottom, one trade prop on the right, and a
// fade into the card body along the bottom. Light comes from the upper left.
// Never put text inside the SVG. Every colour is a CSS variable from theme.css.

export type Token = string;
type Tint = Suit | 'neutral';

export const fill = (token: Token, opacity?: number): CSSProperties => ({ fill: `var(--${token})`, fillOpacity: opacity });
export const stroke = (token: Token, width: number, extra?: CSSProperties): CSSProperties => ({
  fill: 'none',
  stroke: `var(--${token})`,
  strokeWidth: width,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  ...extra,
});
/** Line weights: 2 for outer outlines, 1.25 for inner details. */
export const OUTLINE = 2;
export const DETAIL = 1.25;
/** Filled shape with an ink outline. */
export const solid = (token: Token, width = OUTLINE): CSSProperties => ({ ...stroke('ink', width), fill: `var(--${token})` });

export interface PortraitParts {
  market: Market;
  /** Unique prefix for gradient and clip ids, so many portraits can share a page. */
  uid: string;
}

// ---------- Shading ----------

/**
 * A flat shape with two-tone cel shading: a shade crescent on the lower-right (light from the upper
 * left), an optional thin rim on the lit edge, and a bold outline on top.
 */
export function Cel(props: { id: string; d: string; fill: Token; rim?: boolean; depth?: number; outline?: number; transform?: string; union?: boolean }) {
  const depth = props.depth ?? 3;
  const width = props.outline ?? OUTLINE;
  // `union`: the path is several overlapping subpaths (curls, braid beads). Outline only the merged
  // silhouette by stroking first at double width, then filling over the inner overlaps.
  return (
    <g transform={props.transform}>
      {props.union && <path d={props.d} style={stroke('ink', width * 2)} />}
      <clipPath id={props.id}>
        <path d={props.d} />
      </clipPath>
      <path d={props.d} style={fill(props.fill)} />
      <g clipPath={`url(#${props.id})`}>
        <path d={props.d} style={fill('shade')} />
        <path d={props.d} transform={`translate(${-depth} ${-depth})`} style={fill(props.fill)} />
        {props.rim && <path d={props.d} transform="translate(1.6 1.6)" style={stroke('rim', DETAIL)} />}
      </g>
      {!props.union && <path d={props.d} style={stroke('ink', width)} />}
    </g>
  );
}

/** Four-point sparkle centred on (x, y). */
export function sparkle(x: number, y: number, r: number) {
  const k = r * 0.28;
  return `M${x} ${y - r} L${x + k} ${y - k} L${x + r} ${y} L${x + k} ${y + k} L${x} ${y + r} L${x - k} ${y + k} L${x - r} ${y} L${x - k} ${y - k} Z`;
}

// ---------- Backdrop ----------

/** Wire sag: y of the lantern string at x (the quadratic M0 16 Q60 44 120 16). */
const wireY = (x: number) => 16 + 56 * (x / 120) * (1 - x / 120);
const LANTERNS = [12, 34, 86, 108];

export function Backdrop({ market, uid, tint }: PortraitParts & { tint: Tint }) {
  const deepen = `${uid}-deepen`;
  const tintVar = tint === 'neutral' ? 'neutral-tint' : `suit-${tint}-tint`;
  const deepVar = tint === 'neutral' ? 'neutral-accent' : `suit-${tint}`;
  return (
    <g>
      <defs>
        <linearGradient id={deepen} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.15" style={{ stopColor: `var(--${deepVar})`, stopOpacity: 0 }} />
          <stop offset="1" style={{ stopColor: `var(--${deepVar})`, stopOpacity: 0.32 }} />
        </linearGradient>
      </defs>
      <rect width="120" height="90" style={fill(tintVar)} />
      <rect width="120" height="90" style={{ fill: `url(#${deepen})` }} />
      {/* atmosphere: sparkles under the moon, warm motes in the daylight stalls */}
      {market === 'moonlit' ? (
        <g style={fill('specular', 0.85)}>
          <path d={sparkle(22, 34, 2.6)} />
          <path d={sparkle(100, 40, 2)} />
          <path d={sparkle(30, 56, 1.6)} />
        </g>
      ) : (
        <g style={fill('gold', 0.55)}>
          <circle cx="20" cy="38" r="1.8" />
          <circle cx="102" cy="34" r="1.4" />
          <circle cx="28" cy="58" r="1.2" />
          <circle cx="96" cy="52" r="1" />
        </g>
      )}
      <LanternString market={market} tint={deepVar} />
      <Awning market={market} />
    </g>
  );
}

function LanternString({ market, tint }: { market: Market; tint: Token }) {
  return (
    <g>
      <path d="M0 16 Q60 44 120 16" style={stroke('lantern-wire', 1)} />
      {LANTERNS.map((x, i) => {
        const y = wireY(x);
        return (
          <g key={x}>
            <circle cx={x} cy={y + 5} r="5.5" style={fill('lantern-glow', 0.5)} />
            <path d={`M${x} ${y} V${y + 1.5}`} style={stroke('lantern-wire', 1)} />
            <rect x={x - 2.5} y={y + 1.5} width="5" height="6.5" rx="2" style={solid(i % 2 ? tint : `lantern-${market}`, 1)} />
            <rect x={x - 1.2} y={y + 3} width="1" height="3" rx="0.5" style={fill('specular', 0.8)} />
          </g>
        );
      })}
    </g>
  );
}

/** Striped awning at the very top edge with six scallops hanging to y=13. */
function Awning({ market }: { market: Market }) {
  const a = market === 'moonlit' ? 'moonlit-mid' : 'daylight-edge';
  const b = market === 'moonlit' ? 'moonlit-awning-b' : 'daylight-awning-b';
  return (
    <g>
      <path d={`M0 0 H120 V7 ${'a10 6 0 0 1 -20 0 '.repeat(6)}Z`} style={fill(b)} />
      {[0, 40, 80].map((x) => (
        <path key={x} d={`M${x} 0 H${x + 20} V7 a10 6 0 0 1 -20 0 Z`} style={fill(a)} />
      ))}
      <path d={`M0 7 ${'a10 6 0 0 0 20 0 '.repeat(6)}`} style={stroke('ink', DETAIL)} />
    </g>
  );
}

/** Soft fade of the bust into the light card body below the portrait. Drawn last. */
export function BottomFade({ market, uid }: PortraitParts) {
  const id = `${uid}-fade`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: `var(--card-body-${market})`, stopOpacity: 0 }} />
          <stop offset="1" style={{ stopColor: `var(--card-body-${market})`, stopOpacity: 0.95 }} />
        </linearGradient>
      </defs>
      <rect y="76" width="120" height="14" style={{ fill: `url(#${id})` }} />
    </g>
  );
}

// ---------- Figure ----------

const FACE = 'M47.5 44 a12.5 13.5 0 1 0 25 0 a12.5 13.5 0 1 0 -25 0 Z';
const NECK = 'M55 52 L55 64 Q60 66 65 64 L65 52 Z';
const SHOULDERS = 'M16 90 C18 72 36 62 60 62 C84 62 102 72 104 90 Z';

/** Heads are drawn slightly large for a friendly, readable bust at mini size. */
const HEAD_SCALE = 1.12;

export type Expression = 'smile' | 'grin' | 'smirk' | 'calm';

/** Ground shadow behind the bust. */
export function GroundShadow() {
  return <ellipse cx="62" cy="90" rx="48" ry="8" style={fill('ground-shadow')} />;
}

/** Shared shoulders. `tilt` leans them (degrees), `broad` widens them (1 = standard build). */
export function Torso({ uid, cloth, tilt = 0, broad = 1 }: { uid: string; cloth: Token; tilt?: number; broad?: number }) {
  return <Cel id={`${uid}-torso`} d={SHOULDERS} fill={cloth} rim transform={`rotate(${tilt} 60 90) translate(60 90) scale(${broad} 1) translate(-60 -90)`} />;
}

/** Circle as a path, so it can go through Cel or join other subpaths. */
export const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;

/** A hand: a cel-shaded oval with one knuckle line. */
export function Hand({ id, x, y, skin, r = 6 }: { id: string; x: number; y: number; skin: Token; r?: number }) {
  return (
    <>
      <Cel id={id} d={`M${x - r} ${y} a${r} ${r * 0.87} 0 1 0 ${2 * r} 0 a${r} ${r * 0.87} 0 1 0 ${-2 * r} 0 Z`} fill={skin} depth={1.8} />
      <path d={`M${x - r * 0.6} ${y - r * 0.35} Q${x - r * 0.1} ${y - r * 0.85} ${x + r * 0.4} ${y - r * 0.5}`} style={stroke('ink', DETAIL)} />
    </>
  );
}

/** A long handle (bow stave, hammer haft): ink core under a coloured stroke, plus a lit edge. */
export function Haft({ d, color, width = 3 }: { d: string; color: Token; width?: number }) {
  return (
    <>
      <path d={d} style={stroke('ink', width + 2)} />
      <path d={d} style={stroke(color, width)} />
      <path d={d} transform="translate(-0.6 -0.6)" style={stroke('rim', 0.7, { strokeOpacity: 0.7 })} />
    </>
  );
}

/** Soft radial glow for magical or hot props. */
export function Glow({ id, x, y, r, color }: { id: string; x: number; y: number; r: number; color: Token }) {
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" style={{ stopColor: `var(--${color})`, stopOpacity: 0.85 }} />
          <stop offset="1" style={{ stopColor: `var(--${color})`, stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} style={{ fill: `url(#${id})` }} />
    </>
  );
}

/** Face features for a small fixed set of expressions. Eyes sit at (55, 45) and (65, 45). */
function Face({ expression }: { expression: Expression }) {
  const ink = stroke('ink', DETAIL);
  const openEye = (x: number) => (
    <g key={x}>
      <ellipse cx={x} cy="45" rx="1.4" ry="1.9" style={fill('ink')} />
      <circle cx={x - 0.5} cy="44.2" r="0.55" style={fill('specular')} />
    </g>
  );
  return (
    <g>
      <circle cx="51" cy="49.5" r="2.3" style={fill('cheek')} />
      <circle cx="69" cy="49.5" r="2.3" style={fill('cheek')} />
      <path d="M60.5 46.5 q1.2 1.6 -0.6 2.3" style={stroke('ink', 1, { strokeOpacity: 0.5 })} />
      {expression === 'smile' && (
        <>
          <path d="M52.5 45.6 Q55 43 57.5 45.6 M62.5 45.6 Q65 43 67.5 45.6" style={ink} />
          <path d="M56 51 Q60 54.5 64 51" style={ink} />
        </>
      )}
      {expression === 'grin' && (
        <>
          {openEye(55)}
          {openEye(65)}
          <path d="M55.5 50.5 Q60 56.5 64.5 50.5 Z" style={solid('ink', 1)} />
        </>
      )}
      {expression === 'smirk' && (
        <>
          <path d="M52 40.2 Q55 38.4 58 40" style={ink} />
          <path d="M62.5 41.2 L67.5 41.6" style={ink} />
          {openEye(55)}
          <path d="M62.5 45.4 Q65 46.8 67.5 45.4" style={ink} />
          <path d="M56 51.5 Q61 53.5 65.5 50" style={ink} />
        </>
      )}
      {expression === 'calm' && (
        <>
          <path d="M52.5 45 Q55 47 57.5 45 M62.5 45 Q65 47 67.5 45" style={ink} />
          <path d="M57 51.5 Q60 53 63 51.5" style={ink} />
        </>
      )}
    </g>
  );
}

/**
 * Ears, neck, face and expression. Hair goes in `back` (drawn behind the face) and `front`
 * (drawn over the forehead); headwear is part of `front`. `tilt` rotates the head around the neck.
 */
export function Head(props: { uid: string; skin: Token; expression: Expression; tilt?: number; back?: ReactNode; front?: ReactNode }) {
  return (
    <g>
      <Cel id={`${props.uid}-neck`} d={NECK} fill={props.skin} depth={2.5} />
      <g transform={`rotate(${props.tilt ?? 0} 60 58) translate(60 58) scale(${HEAD_SCALE}) translate(-60 -58)`}>
        {props.back}
        <circle cx="47.5" cy="46" r="3" style={solid(props.skin)} />
        <circle cx="72.5" cy="46" r="3" style={solid(props.skin)} />
        <Cel id={`${props.uid}-face`} d={FACE} fill={props.skin} />
        <Face expression={props.expression} />
        {props.front}
      </g>
    </g>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', width: '100%', height: 'auto' }}>
      {children}
    </svg>
  );
}

// ---------- Portraits ----------

/** No Suit: a friendly passer-by in a knitted scarf, short tousled hair, waving nothing, no trade prop. */
function PasserbyPortrait(p: PortraitParts) {
  const { uid } = p;
  return (
    <>
      <Backdrop {...p} tint="neutral" />
      <GroundShadow />
      <Torso uid={uid} cloth="portrait-cloth-mid" tilt={-3} />
      <Head
        uid={uid}
        skin="skin-1"
        expression="smile"
        tilt={4}
        front={
          <>
            <Cel id={`${uid}-hair`} d="M47 43 C44 30 52 25 60 25 C70 25 77 31 73.5 44 C71 37 67 35 62 36.5 C57 33.5 51 36.5 47 43 Z" fill="hair-brown" rim />
            <path d="M57 26 C58 21 62 19 66 21" style={stroke('ink', OUTLINE)} />
          </>
        }
      />
      {/* mustard knitted scarf, its end thrown back over the left shoulder */}
      <Cel id={`${uid}-tail`} d="M52 65 C45 69 37 72 30 72 L29 79 C38 80 47 76 56 70 Z" fill="daylight-glow" depth={2} />
      <path d="M30 73 L26 74 M29.5 76 L25.5 77.5 M29.5 78.5 L26 80.5" style={stroke('ink', DETAIL)} />
      <Cel id={`${uid}-scarf`} d="M47 60 C54 66 66 66 73 60 L75 67 C65 73 55 73 45 67 Z" fill="daylight-glow" rim />
      <path d="M52 66.5 L51 70.5 M58 67.5 L57.6 71.5 M64 67.5 L64.4 71.5 M70 66 L71 70" style={stroke('daylight-mid', DETAIL)} />
      <BottomFade {...p} />
    </>
  );
}

/** One star card in the Seer's fan, rotated about the hand. */
function StarCard({ angle }: { angle: number }) {
  return (
    <g transform={`rotate(${angle})`}>
      <rect x="-4.6" y="-22" width="9.2" height="14" rx="1.6" style={solid('card-box', DETAIL)} />
      <rect x="-3" y="-20.4" width="6" height="10.8" rx="1" style={stroke('suit-seers', 0.8)} />
      <path d={sparkle(0, -15, 2.6)} style={fill('suit-seers')} />
    </g>
  );
}

/**
 * Seers hero: a sharp-eyed card reader in a tall indigo head wrap that twists up past the awning,
 * a gold crescent pin, one eyebrow raised and a wink, fanning five star cards up in her raised hand.
 */
function SeerPortrait(p: PortraitParts) {
  const { uid } = p;
  return (
    <>
      <Backdrop {...p} tint="seers" />
      <GroundShadow />
      <Torso uid={uid} cloth="suit-seers" tilt={-4} />
      {/* star dots on the robe */}
      <g style={fill('specular', 0.9)}>
        <path d={sparkle(32, 80, 1.8)} />
        <path d={sparkle(41, 72, 1.4)} />
        <path d={sparkle(24, 88, 1.4)} />
      </g>
      {/* open collar */}
      <Cel id={`${uid}-collar`} d="M48 64 C52 70 56 76 60 80 C64 76 68 70 72 64 C66 66 54 66 48 64 Z" fill="skin-3" depth={2} />
      <path d="M57 71 a3.2 3.2 0 1 0 6 0 a2.4 2.4 0 1 1 -6 0 Z" style={solid('gold', 1)} />
      <Head
        uid={uid}
        skin="skin-3"
        expression="smirk"
        tilt={-5}
        back={<path d="M47 40 C44 48 45 55 49 58 L51 46 Z M73 40 C76 48 75 55 71 58 L69 46 Z" style={solid('hair-black', DETAIL)} />}
        front={
          <>
            {/* tall twisted head wrap: the Seers silhouette */}
            <Cel id={`${uid}-knot`} d="M54 30 C52 18 58 8 70 2 C68 10 70 18 66 30 Z" fill="moonlit-mid" rim />
            <path d="M57 24 C60 20 63 18 67 17 M56 18 C59 13 62 10 66 8" style={stroke('rim', DETAIL, { strokeOpacity: 0.6 })} />
            <Cel id={`${uid}-wrap`} d="M46 42 C44 29 51 23 60 23 C69 23 76 29 74 42 C69 37 65 35 60 35 C55 35 51 37 46 42 Z" fill="moonlit-mid" rim />
            {/* crescent pin on the wrap */}
            <path d="M63 28 a3.4 3.4 0 1 0 5.5 3.6 a2.6 2.6 0 1 1 -5.5 -3.6 Z" style={solid('gold', 1)} />
            <circle cx="64.5" cy="29.5" r="0.7" style={fill('specular')} />
          </>
        }
      />
      {/* raised forearm crossing the bust edge, fan of star cards, hand in front */}
      <Cel id={`${uid}-sleeve`} d="M80 90 C80 80 84 72 90 68 L98 72 C95 77 93 83 93 90 Z" fill="suit-seers" rim />
      <g transform="translate(93 66) scale(1.25)">
        {[-48, -26, -4, 18, 40].map((a) => (
          <StarCard key={a} angle={a} />
        ))}
      </g>
      <Cel id={`${uid}-hand`} d="M87.5 66.5 a6 5.2 0 1 0 12 0 a6 5.2 0 1 0 -12 0 Z" fill="skin-3" depth={1.8} />
      <path d="M89.5 64.5 Q92 61.5 95 63.5" style={stroke('ink', DETAIL)} />
      <BottomFade {...p} />
    </>
  );
}

/**
 * Alchemists: a young brewer with a wild auburn cloud of curls, brass goggles pushed up, grinning,
 * holding a bubbling flask up to the light in the LEFT hand. Head tips right, shoulders lean left.
 */
function AlchemistPortrait(p: PortraitParts) {
  const { uid } = p;
  const curls = [circle(46, 35, 8), circle(53, 27, 9), circle(66, 26, 9), circle(75, 34, 8), circle(43, 46, 6.5), circle(77, 46, 6.5), circle(60, 22, 7.5)].join(' ');
  return (
    <>
      <Backdrop {...p} tint="alchemists" />
      <GroundShadow />
      <Torso uid={uid} cloth="suit-alchemists" tilt={4} />
      {/* cream work coat lapels over the green vest */}
      <Cel id={`${uid}-lapel`} d="M46 64 L56 66 L60 84 L50 90 L40 90 Z M74 64 L64 66 L60 84 L70 90 L80 90 Z" fill="card-body-daylight" depth={2} />
      <Head
        uid={uid}
        skin="skin-1"
        expression="grin"
        tilt={6}
        back={
          <>
            <Cel id={`${uid}-curls`} d={curls} fill="hair-auburn" union />
            <path d="M42 36 q3 -3 6 0 M50 25 q3 -3 6 0 M64 23 q3 -3 6 0 M74 32 q3 -2 5 1" style={stroke('ink', DETAIL)} />
          </>
        }
        front={
          <>
            <Cel id={`${uid}-fringe`} d="M47 41 C46 33 51 29 55 31 C58 27 63 27 66 31 C70 29 75 33 73 41 C70 37 66 36 62 38 C58 35 52 36 47 41 Z" fill="hair-auburn" />
            {/* brass goggles on the forehead */}
            <path d="M45 34 L75 34" style={stroke('ink', 2.6)} />
            <circle cx="54" cy="33.5" r="4.4" style={solid('gold', 1.5)} />
            <circle cx="66" cy="33.5" r="4.4" style={solid('gold', 1.5)} />
            <circle cx="54" cy="33.5" r="2.6" style={solid('suit-alchemists-tint', 1)} />
            <circle cx="66" cy="33.5" r="2.6" style={solid('suit-alchemists-tint', 1)} />
            <circle cx="53" cy="32.5" r="0.8" style={fill('specular')} />
            <circle cx="65" cy="32.5" r="0.8" style={fill('specular')} />
          </>
        }
      />
      {/* raised left arm, flask held up to the light */}
      <Cel id={`${uid}-sleeve`} d="M40 90 C40 80 36 72 30 68 L22 72 C25 77 27 83 27 90 Z" fill="card-body-daylight" rim />
      <Glow id={`${uid}-glow`} x={26} y={50} r={17} color="lantern-glow" />
      <path d="M23 36 L23 43 M29 36 L29 43" style={stroke('ink', OUTLINE)} />
      <Cel id={`${uid}-flask`} d={`M23.5 36 H28.5 V43 A8.5 8.5 0 1 1 23.5 43 Z`} fill="suit-alchemists-tint" depth={2} />
      <path d="M18.4 51 A8 8 0 0 0 33.6 51 Z" style={solid('suit-alchemists', DETAIL)} />
      <rect x="21.5" y="34" width="9" height="3" rx="1.2" style={solid('hair-brown', DETAIL)} />
      <ellipse cx="22" cy="47" rx="1.3" ry="2.6" transform="rotate(25 22 47)" style={fill('specular')} />
      <g style={solid('specular', 0.8)}>
        <circle cx="28" cy="30" r="1.7" />
        <circle cx="24" cy="25" r="1.3" />
        <circle cx="29" cy="20" r="1" />
      </g>
      <Hand id={`${uid}-hand`} x={26} y={64} skin="skin-1" />
      <BottomFade {...p} />
    </>
  );
}

/**
 * Enchanters: a silver-haired elder with a high crescent-moon bun and one long beaded earring,
 * calm smile, a paper lantern floating between two cupped hands. Upright and symmetric.
 */
function EnchanterPortrait(p: PortraitParts) {
  const { uid } = p;
  return (
    <>
      <Backdrop {...p} tint="enchanters" />
      <GroundShadow />
      <Torso uid={uid} cloth="suit-enchanters" />
      {/* high collar */}
      <Cel id={`${uid}-collar`} d="M47 62 C50 58 54 58 56 62 L60 70 L64 62 C66 58 70 58 73 62 L70 70 C64 74 56 74 50 70 Z" fill="moonlit-mid" depth={2} />
      <Head
        uid={uid}
        skin="skin-4"
        expression="calm"
        tilt={-2}
        back={<Cel id={`${uid}-hairback`} d="M45 48 C43 33 51 26 60 26 C69 26 77 33 75 48 Z" fill="hair-silver" />}
        front={
          <>
            {/* crescent-moon bun, horns up: the Enchanters silhouette */}
            <Cel id={`${uid}-bunknot`} d={circle(60, 24, 5)} fill="hair-silver" depth={1.5} />
            <Cel id={`${uid}-bun`} d="M45 12 A15 15 0 0 0 75 12 A17 17 0 0 1 45 12 Z" fill="hair-silver" rim depth={2} />
            <Cel id={`${uid}-hair`} d="M47 42 C46 32 52 28 60 28 C68 28 74 32 73 42 C69 37 64 35 60 37 C56 35 51 37 47 42 Z" fill="hair-silver" rim />
            <circle cx="60" cy="27.5" r="1.8" style={solid('suit-enchanters', 1)} />
            {/* long beaded earring */}
            <path d="M72.5 48 L73 61" style={stroke('ink', 1)} />
            <circle cx="72.7" cy="52" r="1.4" style={solid('gold', 0.8)} />
            <circle cx="72.8" cy="56" r="1.4" style={solid('suit-enchanters', 0.8)} />
            <circle cx="73" cy="60.5" r="1.9" style={solid('gold', 0.8)} />
          </>
        }
      />
      {/* floating paper lantern between cupped hands */}
      <Glow id={`${uid}-glow`} x={60} y={72} r={20} color="lantern-glow" />
      <Cel id={`${uid}-lantern`} d="M51 72 a9 8 0 1 0 18 0 a9 8 0 1 0 -18 0 Z" fill="lantern-glow" depth={2} />
      <path d="M60 64 V80 M55 65.5 Q52 72 55 78.5 M65 65.5 Q68 72 65 78.5" style={stroke('suit-enchanters', DETAIL)} />
      <rect x="56" y="62" width="8" height="2.6" rx="1" style={solid('suit-enchanters', 1)} />
      <rect x="56" y="79.6" width="8" height="2.6" rx="1" style={solid('suit-enchanters', 1)} />
      <ellipse cx="55.5" cy="69" rx="1.2" ry="2.4" style={fill('specular')} />
      <g style={fill('specular', 0.9)}>
        <path d={sparkle(46, 66, 2)} />
        <path d={sparkle(75, 70, 1.6)} />
      </g>
      <Hand id={`${uid}-handl`} x={47} y={86} skin="skin-4" />
      <Hand id={`${uid}-handr`} x={73} y={86} skin="skin-4" />
      <BottomFade {...p} />
    </>
  );
}

/**
 * Hunters: a wiry tracker in a wide conical reed hat tipped back, a leaf in the band, grinning
 * with happy squint, a bow rising behind the LEFT shoulder, right hand on the strap. Leans right.
 */
function HunterPortrait(p: PortraitParts) {
  const { uid } = p;
  return (
    <>
      <Backdrop {...p} tint="hunters" />
      <GroundShadow />
      {/* bow behind the body, rising past the awning */}
      <path d="M17 90 L41 2" style={stroke('ink', 0.9)} />
      <Haft d="M17 90 Q-2 42 41 2" color="hair-brown" width={3.2} />
      <path d="M5 52 Q6 38 14 26" style={stroke('specular', 1)} />
      <Torso uid={uid} cloth="suit-hunters" tilt={5} broad={0.92} />
      {/* quiver strap across the chest */}
      <path d="M38 68 L82 90" style={stroke('ink', 5.5)} />
      <path d="M38 68 L82 90" style={stroke('hair-brown', 3.5)} />
      <Head
        uid={uid}
        skin="skin-2"
        expression="smile"
        tilt={5}
        back={<path d="M47 41 C45 47 46 52 49 55 L51 44 Z M73 41 C75 47 74 52 71 55 L69 44 Z" style={solid('hair-black', DETAIL)} />}
        front={
          <>
            {/* conical reed hat tipped back: the Hunters silhouette */}
            <Cel id={`${uid}-hat`} d="M31 38 L63 9 L90 31 Q62 41 31 38 Z" fill="daylight-awning-b" rim />
            <path d="M44 30 L63 10 L77 27 M53 34 L63 10 L68 35" style={stroke('daylight-mid', DETAIL)} />
            <path d="M33 36.6 Q62 39.5 88 30.4 L86 27.8 Q61 36 35 33.6 Z" style={solid('suit-hunters', 1)} />
            <path d="M80 30 C84 22 90 20 94 21 C92 26 87 30 80 30 Z" style={solid('suit-hunters', 1)} />
            <path d="M81 29.5 L92 22" style={stroke('suit-hunters-tint', 0.8)} />
          </>
        }
      />
      <Hand id={`${uid}-hand`} x={75} y={84} skin="skin-2" />
      <BottomFade {...p} />
    </>
  );
}

/**
 * Mercenaries: a broad sellsword, shaved sides with a braided crest, a scar through the left brow,
 * smirking, a long hammer resting on the RIGHT shoulder. Heavy shoulders lean left.
 */
function MercenaryPortrait(p: PortraitParts) {
  const { uid } = p;
  const braid = [circle(70, 27, 2.6), circle(73, 31, 2.6), circle(75.5, 35.5, 2.5), circle(77, 40, 2.4), circle(77.6, 44.5, 2.2)].join(' ');
  return (
    <>
      <Backdrop {...p} tint="mercenaries" />
      <GroundShadow />
      <Torso uid={uid} cloth="suit-mercenaries" tilt={-6} broad={1.1} />
      {/* plated pad on the left shoulder */}
      <Cel id={`${uid}-pad`} transform="translate(5 7)" d="M14 80 C14 70 24 63 36 63 L41 73 C32 73 24 77 19 85 Z" fill="portrait-cloth-mid" rim />
      <circle cx="32" cy="77" r="1.3" style={solid('silver', 0.8)} />
      <circle cx="40" cy="75" r="1.3" style={solid('silver', 0.8)} />
      <Head
        uid={uid}
        skin="skin-3"
        expression="smirk"
        tilt={-3}
        back={<Cel id={`${uid}-braid`} d={braid} fill="hair-brown" depth={1.2} union />}
        front={
          <>
            {/* shaved sides: stubble shading */}
            <path d="M47.5 42 C47 34 51 30 55 29 L55 38 Z M72.5 42 C73 34 69 30 65 29 L65 38 Z" style={fill('shade')} />
            {/* braided crest: the Mercenaries silhouette */}
            <Cel id={`${uid}-crest`} d="M54 37 C53 26 57 18 64 14 C68 20 68 30 66 37 C62 35 58 35 54 37 Z" fill="hair-brown" rim />
            <path d="M57 30 L64 27 M56 24 L63 21" style={stroke('ink', DETAIL)} />
            {/* scar through the left brow */}
            <path d="M51 37 L57.5 46" style={stroke('danger-on-card', 1.3, { strokeOpacity: 0.75 })} />
          </>
        }
      />
      {/* long hammer over the right shoulder */}
      <Haft d="M64 96 L100 30" color="hair-brown" width={3} />
      <g transform="translate(101 28) rotate(29)">
        <rect x="-9" y="-5.5" width="18" height="11" rx="2" style={solid('silver')} />
        <rect x="-9" y="-5.5" width="18" height="3" rx="1.5" style={fill('silver-shine', 0.9)} />
        <rect x="-9" y="-5.5" width="18" height="11" rx="2" style={stroke('ink', OUTLINE)} />
      </g>
      <Cel id={`${uid}-arm`} d="M76 80 C78 70 80 64 82 58 L90 60 C89 67 88 74 88 82 Z" fill="suit-mercenaries" rim />
      <Hand id={`${uid}-hand`} x={85} y={58} skin="skin-3" />
      <BottomFade {...p} />
    </>
  );
}

/**
 * Smiths: a smith with a short bob under a knotted bandana, soot on one cheek, leather apron,
 * hammer raised high in the RIGHT hand over a glowing horseshoe on the anvil.
 */
function SmithPortrait(p: PortraitParts) {
  const { uid } = p;
  return (
    <>
      <Backdrop {...p} tint="smiths" />
      <GroundShadow />
      <Torso uid={uid} cloth="suit-smiths" tilt={-2} />
      {/* leather apron with neck strap */}
      <path d="M50 66 L56 58 M70 66 L64 58" style={stroke('ink', 2.4)} />
      <Cel id={`${uid}-apron`} d="M46 66 L74 66 L80 90 L40 90 Z" fill="hair-brown" rim depth={2} />
      <Head
        uid={uid}
        skin="skin-2"
        expression="grin"
        tilt={3}
        back={<Cel id={`${uid}-bob`} d="M43 53 C41 34 49 26 60 26 C71 26 79 34 77 53 L71 53 L71 42 L49 42 L49 53 Z" fill="hair-auburn" />}
        front={
          <>
            {/* soot smudge on the right cheek */}
            <ellipse cx="69.5" cy="51" rx="3" ry="1.8" style={fill('ink', 0.3)} />
            {/* knotted bandana, tails out to the left: the Smiths silhouette */}
            <Cel id={`${uid}-tails`} d="M47 33 L36 26 L38 33 Z M47 35 L35 38 L41 41 Z" fill="portrait-cloth-dark" depth={1.2} />
            <Cel id={`${uid}-bandana`} d="M46 41 C45 30 52 25 60 25 C68 25 75 30 74 41 C68 36 52 36 46 41 Z" fill="portrait-cloth-dark" rim />
            <circle cx="46.5" cy="34" r="2.4" style={solid('portrait-cloth-dark', 1.2)} />
            <path d="M53 30 L55 31 M64 29 L66 30.5" style={stroke('suit-smiths', DETAIL)} />
          </>
        }
      />
      {/* raised right arm and hammer */}
      <Cel id={`${uid}-sleeve`} d="M80 78 C85 64 89 54 91 48 L100 50 C98 58 96 68 94 80 Z" fill="suit-smiths" rim />
      <Haft d="M98 56 L92 18" color="hair-brown" width={3} />
      <g transform="translate(91.5 15) rotate(-9)">
        <rect x="-10" y="-5" width="20" height="10" rx="1.8" style={solid('portrait-cloth-mid')} />
        <rect x="-10" y="-5" width="20" height="2.8" rx="1.4" style={fill('silver-shine', 0.85)} />
        <rect x="-10" y="-5" width="20" height="10" rx="1.8" style={stroke('ink', OUTLINE)} />
      </g>
      <Hand id={`${uid}-hand`} x={95.5} y={47} skin="skin-2" />
      <BottomFade {...p} />
      {/* anvil and glowing horseshoe stay in front of the fade */}
      <Cel id={`${uid}-anvil`} d="M76 79 L86 78 H113 L113 83 H107 L104 87 H108 V90 H90 V87 H94 L91 83 H86 Z" fill="portrait-cloth-dark" rim depth={2} />
      <Glow id={`${uid}-glow`} x={99} y={74} r={11} color="daylight-glow" />
      <path d="M94.5 78 Q94.5 71.5 99.5 71.5 Q104.5 71.5 104.5 78" style={stroke('ink', 4)} />
      <path d="M94.5 78 Q94.5 71.5 99.5 71.5 Q104.5 71.5 104.5 78" style={stroke('gold', 2.2)} />
      <path d="M96 74 Q96.5 72.8 98 72.6" style={stroke('specular', 0.9)} />
      <g style={fill('gold')}>
        <path d={sparkle(108, 70, 2.2)} />
        <path d={sparkle(90, 69, 1.6)} />
      </g>
    </>
  );
}

/**
 * One function per Suit. To add a Suit, write a sibling of SeerPortrait from Backdrop, GroundShadow,
 * Torso, Head (skin, hair, expression, tilt), Cel and BottomFade, then register it here.
 * Suits without a portrait fall back to the passer-by.
 */
const PORTRAITS: Partial<Record<Suit, Draw>> = {
  seers: SeerPortrait,
  alchemists: AlchemistPortrait,
  enchanters: EnchanterPortrait,
  hunters: HunterPortrait,
  mercenaries: MercenaryPortrait,
  smiths: SmithPortrait,
};

export type Draw = (p: PortraitParts) => ReactNode;

/** One portrait in the shared 120x90 frame, with its own id prefix for gradients and clips. */
export function PortraitFrame(props: { draw: Draw; market: Market }) {
  const uid = `nb${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return <Frame>{props.draw({ market: props.market, uid })}</Frame>;
}

/** The portrait of a Suit: also the fallback for an adventurer with no portrait of its own. */
export function SuitPortrait(props: { suit?: Suit; market: Market }) {
  return <PortraitFrame draw={(props.suit && PORTRAITS[props.suit]) || PasserbyPortrait} market={props.market} />;
}
