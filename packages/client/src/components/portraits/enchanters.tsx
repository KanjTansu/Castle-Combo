import type { Draw } from '../SuitPortrait.tsx';
import { DETAIL, Figure, Glow, Haft, Hand, Orb, Raise, Scene, cel, circle, crescent, fill, garb, hair, solid, sparkle, stroke, wear, type Token } from './kit.tsx';

/** front: the high crescent-moon bun, horns up (the Enchanters silhouette), with a pin */
const moonBun = (u: string, c: Token, pin: Token = 'suit-enchanters') => (
  <>
    {cel(u, 'bunknot', circle(60, 24, 5), c, { depth: 1.5 })}
    {cel(u, 'bun', 'M45 12 A15 15 0 0 0 75 12 A17 17 0 0 1 45 12 Z', c, { rim: true, depth: 2 })}
    <circle cx="60" cy="27.5" r="1.8" style={solid(pin, 1)} />
  </>
);

// The cost coin covers about x < 28, y < 28 of the frame and the Suit badges x > 93, y < 26 (y < 50 with two Suits);
// the Moon icon sits under the coin and the discount ribbon covers the frame below y 65. Props stay clear of those.

// Adventurers whose first Suit is Enchanters: moon buns, sparkles, glowing things and soft purple cloth.
export const ENCHANTERS: Record<string, Draw> = {
  /** Enchanted-candle seller: moon bun and earring, holding up a tall candle that burns with a purple flame. */
  'moonlit-03': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="enchanters">
        <Figure u={u} cloth="suit-enchanters" skin="skin-2" face="smile" tilt={-4} lean={3} garment={garb.scarf(u, 'gold-soft')} back={hair.cap(u, 'hair-black')} front={<>{hair.parted(u, 'hair-black')}{moonBun(u, 'hair-black', 'gold')}{wear.earring('suit-enchanters')}</>} />
        <Raise u={u} x={84} y={57} cloth="suit-enchanters" skin="skin-2">
          <Glow id={`${u}-glow`} x={0} y={-30} r={14} color="lantern-glow" />
          <rect x="-4" y="-23" width="8" height="24" rx="1.5" style={solid('card-box', DETAIL)} />
          <path d="M-4 -17 q2 3 3.5 0 M0.5 -23 v5" style={stroke('ink', 0.9)} />
          <path d="M-9 -1 H9 L6 4 H-6 Z" style={solid('gold', DETAIL)} />
          <path d="M0 -38 C6 -32 5 -25 0 -24 C-5 -25 -6 -32 0 -38 Z" style={solid('suit-enchanters', DETAIL)} />
          <path d="M0 -32 C2.4 -29 2 -26.5 0 -26 C-2 -26.5 -2.4 -29 0 -32 Z" style={fill('specular', 0.9)} />
        </Raise>
        <g style={fill('gold')}>
          <path d={sparkle(36, 44, 2.4)} />
          <path d={sparkle(93, 40, 1.8)} />
        </g>
      </Scene>
    );
  },

  /** Firefly-light catcher: a spiky-haired youth with a hoop net and a jar of glowing fireflies. */
  'moonlit-05': (p) => {
    const u = p.uid;
    const fly = (x: number, y: number) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.9" style={solid('lantern-glow', 0.8)} />;
    return (
      <Scene p={p} suit="enchanters">
        {[[44, 20], [78, 18], [90, 34]].map(([x, y]) => fly(x, y))}
        <Figure u={u} cloth="suit-enchanters" skin="skin-3" face="grin" tilt={6} lean={-4} garment={garb.strap('hair-brown')} back={hair.cap(u, 'hair-brown')} front={<>{hair.spikes(u, 'hair-brown')}{wear.band('gold')}</>} />
        <Raise u={u} side="left" x={40} y={59} cloth="suit-enchanters" skin="skin-3">
          <Haft d="M0 14 L0 -19" color="hair-brown" width={2.2} />
          <path d="M-9 -28 Q0 -6 9 -28 Z" style={{ ...stroke('ink', 1), fill: 'var(--specular)', fillOpacity: 0.45 }} />
          <path d="M-4 -27 Q-2 -19 0 -17 M4 -27 Q2 -19 0 -17" style={stroke('ink', 0.7)} />
          <ellipse cx="0" cy="-28" rx="9" ry="3" style={stroke('ink', 3.4)} />
          <ellipse cx="0" cy="-28" rx="9" ry="3" style={stroke('gold', 1.6)} />
        </Raise>
        <Raise u={u} x={84} y={59} cloth="suit-enchanters" skin="skin-3">
          <Glow id={`${u}-glow`} x={0} y={-13} r={16} color="lantern-glow" />
          {cel(u, 'jar', 'M-8 -25 H8 V-3 Q8 0 5 0 H-5 Q-8 0 -8 -3 Z', 'bottle-glass', { depth: 2 })}
          <rect x="-9" y="-29" width="18" height="4.5" rx="1.2" style={solid('hair-brown', DETAIL)} />
          {[[-3, -17], [3, -10], [2.5, -20], [-3.5, -8]].map(([x, y]) => fly(x, y))}
        </Raise>
      </Scene>
    );
  },

  /** Flautist who lulls the clouds: eyes closed over a long flute, a little cloud dozing above. */
  'moonlit-09': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="enchanters">
        {cel(u, 'cloud', [circle(74, 27, 5), circle(80, 23.5, 6.5), circle(87, 27, 5), circle(80.5, 29, 5)].join(' '), 'specular', { union: true, depth: 1.5, outline: DETAIL })}
        <path d="M76 27 q1.6 1.6 3.2 0 M82 27 q1.6 1.6 3.2 0" style={stroke('ink', 0.9)} />
        <path d="M88 47 v-9 l5 -1.5 v9" style={stroke('suit-enchanters', DETAIL)} />
        <g style={fill('suit-enchanters')}>
          <circle cx="86.4" cy="47" r="2" />
          <circle cx="91.4" cy="45.5" r="2" />
        </g>
        <Figure u={u} cloth="suit-enchanters" skin="skin-1" face="calm" tilt={-6} lean={4} garment={garb.high(u, 'moonlit-mid')} back={hair.long(u, 'hair-auburn')} front={<>{hair.sweep(u, 'hair-auburn')}{wear.beret(u, 'moonlit-mid')}</>} />
        <Raise u={u} side="left" x={41} y={59} cloth="suit-enchanters" skin="skin-1" />
        <Raise u={u} x={82} y={55} cloth="suit-enchanters" skin="skin-1">
          <path d="M-48 4.7 L10 -1" style={stroke('ink', 5.6)} />
          <path d="M-48 4.7 L10 -1" style={stroke('gold-soft', 3.2)} />
          <g style={fill('ink')}>
            <circle cx="-30" cy="2.9" r="0.9" />
            <circle cx="-24" cy="2.3" r="0.9" />
            <circle cx="-18" cy="1.7" r="0.9" />
            <circle cx="-12" cy="1.1" r="0.9" />
          </g>
        </Raise>
        <Hand id={`${u}-hl2`} x={41} y={59.5} skin="skin-1" />
      </Scene>
    );
  },

  /** Rune carver: a bearded smith in bandana and apron, chisel in one hand, a stone tablet with a glowing rune in the other. */
  'moonlit-13': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="enchanters">
        <Figure u={u} cloth="suit-enchanters" skin="skin-3" face="smirk" tilt={5} lean={-3} broad={1.05} garment={garb.apron(u, 'hair-brown')} front={<>{hair.beard(u, 'hair-black')}{wear.bandana(u, 'suit-smiths')}</>} />
        <Raise u={u} side="left" x={37} y={58} cloth="suit-enchanters" skin="skin-3">
          <g transform="rotate(35)">
            <path d="M-2.2 8 V-15 L0 -21 L2.2 -15 V8 Z" style={solid('silver', DETAIL)} />
            <path d="M-3 2 H3" style={stroke('ink', 1)} />
          </g>
        </Raise>
        <Raise u={u} x={79} y={60} cloth="suit-enchanters" skin="skin-3">
          <Glow id={`${u}-glow`} x={0} y={-19} r={17} color="lantern-glow" />
          {cel(u, 'tablet', 'M-11 -30 Q0 -37 11 -30 V-3 H-11 Z', 'portrait-cloth-neutral', { rim: true, depth: 2 })}
          <path d="M-4 -28 L4 -22 L-4 -16 L4 -10 M0 -25 V-7" style={stroke('lantern-glow', 1.8)} />
        </Raise>
      </Scene>
    );
  },

  /** Queen of the mist veil: a gold crown over a pale veil, an open palm raising curls of mist. */
  'moonlit-16': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="enchanters">
        <Figure
          u={u}
          cloth="suit-enchanters"
          skin="skin-1"
          face="calm"
          tilt={3}
          lean={-2}
          garment={<>{garb.high(u, 'silver')}{garb.beads('suit-enchanters-tint')}</>}
          back={cel(u, 'veil', 'M42 70 C33 42 44 20 60 20 C76 20 87 42 78 70 L71 62 L49 62 Z', 'silver')}
          front={
            <>
              {hair.parted(u, 'hair-silver')}
              {wear.crown(u, 'gold')}
              <circle cx="60" cy="27" r="2.2" style={solid('suit-enchanters', 1)} />
              {wear.earring('suit-enchanters')}
            </>
          }
        />
        <path d="M24 62 q8 -7 14 -1 q3 6 -3 7 M30 50 q6 -5 11 0 q2 4 -2 5 M76 40 q8 -6 13 0 q2 5 -3 6" style={stroke('specular', 1.8)} />
        <Raise u={u} x={86} y={60} cloth="suit-enchanters" skin="skin-1" open />
      </Scene>
    );
  },

  /** Moon-shadow huntress: a dark hood pinned with a crescent, a bow in one hand and a crescent-headed arrow in the other. */
  'moonlit-18': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="enchanters">
        <Figure
          u={u}
          cloth="suit-enchanters"
          skin="skin-4"
          face="smirk"
          tilt={-5}
          lean={4}
          garment={garb.strap('suit-hunters')}
          back={wear.hoodBack(u, 'portrait-cloth-dark')}
          front={<>{hair.sweep(u, 'hair-black')}{wear.hoodFront(u, 'portrait-cloth-dark')}{wear.crescent(57.5, 24.5)}</>}
        />
        <Raise u={u} side="left" x={35} y={60} cloth="suit-enchanters" skin="skin-4">
          <path d="M5 -29 L5 27" style={stroke('specular', 1)} />
          <Haft d="M5 -29 Q-13 -1 5 27" color="suit-hunters" width={2.6} />
        </Raise>
        <Raise u={u} x={83} y={60} cloth="suit-enchanters" skin="skin-4">
          <Haft d="M0 12 L0 -20" color="hair-brown" width={2} />
          <Glow id={`${u}-glow`} x={0} y={-25} r={11} color="lantern-glow" />
          <path d={crescent(0, -25, 6)} transform="rotate(90 0 -25)" style={solid('lantern-glow', DETAIL)} />
        </Raise>
      </Scene>
    );
  },

  /** Spell storyteller: a big white beard under a tasselled cap, reading from an open book that glows and sheds sparks. */
  'moonlit-23': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="enchanters">
        <Figure u={u} cloth="suit-enchanters" skin="skin-2" face="grin" tilt={-3} lean={2} back={hair.tufts(u, 'hair-silver')} front={<>{hair.bigBeard(u, 'hair-silver')}{hair.moustache('hair-silver', true)}{wear.fez(u, 'moonlit-mid', 'gold')}</>} />
        <Glow id={`${u}-glow`} x={60} y={67} r={24} color="lantern-glow" />
        {cel(u, 'book', 'M36 68 Q48 62 60 68 Q72 62 84 68 V84 Q72 78 60 84 Q48 78 36 84 Z', 'card-body-daylight', { rim: true, depth: 2 })}
        <path d="M60 68 V84" style={stroke('ink', DETAIL)} />
        <path d="M41 71.5 Q48 68.5 55 71.5 M41 76 Q48 73 55 76 M65 71.5 Q72 68.5 79 71.5 M65 76 Q72 73 79 76" style={stroke('suit-enchanters', 1)} />
        <g style={fill('gold')}>
          <path d={sparkle(37, 55, 3.2)} />
          <path d={sparkle(84, 52, 2.6)} />
          <path d={sparkle(33, 43, 2)} />
          <path d={sparkle(88, 40, 1.8)} />
        </g>
        <Hand id={`${u}-hl`} x={36} y={77} skin="skin-2" />
        <Hand id={`${u}-hr`} x={84} y={77} skin="skin-2" />
      </Scene>
    );
  },

  /** Moon caller: a brass horn blown up at a crescent moon, its call rising in rings. */
  'moonlit-27': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="enchanters">
        <Glow id={`${u}-glow`} x={81} y={21} r={15} color="lantern-glow" />
        <path d={crescent(81, 21, 8.5)} transform="rotate(-150 81 21)" style={solid('lantern-glow', DETAIL)} />
        <Figure u={u} cloth="suit-enchanters" skin="skin-4" face="smile" tilt={8} lean={-5} garment={<>{garb.open(u, 'skin-4')}{garb.beads('gold-soft')}</>} back={hair.braids(u, 'hair-black')} front={<>{hair.bowl(u, 'hair-black')}{wear.band('suit-enchanters-tint')}{wear.feather('silver', 52, 36, -16)}</>} />
        <Raise u={u} x={79} y={59} cloth="suit-enchanters" skin="skin-4">
          {cel(u, 'horn', 'M-14 -3 C-6 -1 3 -7 7 -22 L15 -18 C10 -2 -2 6 -14 4 Z', 'gold', { rim: true, depth: 1.5 })}
          <path d="M17 -17 L5 -23" style={stroke('ink', 3)} />
        </Raise>
        <path d="M95 44 q4 -1 5 -5 M97 48 q6 -2 8 -8" style={stroke('specular', 1.4)} />
      </Scene>
    );
  },

  /** Glass-marble child: a small seller with a ponytail and a tray of marbles, holding the brightest one up. */
  'moonlit-29': (p) => {
    const u = p.uid;
    const marbles: [number, Token][] = [[43, 'suit-seers-tint'], [52, 'charm'], [61, 'suit-alchemists-tint'], [70, 'gold-soft'], [78, 'suit-hunters-tint']];
    return (
      <Scene p={p} suit="enchanters">
        <Figure u={u} cloth="suit-enchanters" skin="skin-2" face="grin" tilt={7} lean={-4} broad={0.86} back={<>{hair.pony(u, 'hair-auburn')}{hair.cap(u, 'hair-auburn')}</>} front={hair.fringe(u, 'hair-auburn')} />
        <path d="M44 62 L38 75 M76 62 L84 75" style={stroke('ink', 2)} />
        {marbles.map(([x, c]) => (
          <g key={x}>
            <circle cx={x} cy="71" r="4.4" style={solid(c, 1)} />
            <circle cx={x - 1.4} cy="69.6" r="1" style={fill('specular')} />
          </g>
        ))}
        {cel(u, 'tray', 'M34 73 H88 L85 85 H37 Z', 'hair-brown', { rim: true, depth: 2 })}
        <Raise u={u} x={87} y={57} cloth="suit-enchanters" skin="skin-2">
          <Orb u={u} x={-1} y={-9} r={7.5} color="suit-enchanters-tint" />
          <path d={sparkle(-0.5, -8.5, 3)} style={fill('suit-enchanters')} />
        </Raise>
      </Scene>
    );
  },

  /** Light-sword guard: a plumed helmet and a shoulder plate, a sword of pure light held upright. */
  'moonlit-31': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="enchanters">
        <Figure
          u={u}
          cloth="suit-enchanters"
          skin="skin-3"
          face="smirk"
          tilt={-3}
          lean={2}
          broad={1.08}
          garment={garb.pad(u, 'silver')}
          front={<>{hair.moustache('hair-brown', true)}{wear.plume(u, 'suit-mercenaries')}{wear.helm(u, 'silver')}</>}
        />
        <Raise u={u} x={83} y={60} cloth="suit-enchanters" skin="skin-3">
          <Glow id={`${u}-glow`} x={0} y={-22} r={17} color="lantern-glow" />
          <path d="M-3.4 -5 V-33 L0 -40 L3.4 -33 V-5 Z" style={solid('lantern-glow', DETAIL)} />
          <path d="M0 -36 V-6" style={stroke('specular', 1.4)} />
          <path d="M-9 -6 H9 V-2 H-9 Z" style={solid('gold', DETAIL)} />
          <Haft d="M0 -2 V9" color="hair-brown" />
        </Raise>
        <g style={fill('specular', 0.9)}>
          <path d={sparkle(73, 28, 2.4)} />
          <path d={sparkle(92, 46, 1.8)} />
        </g>
      </Scene>
    );
  },

  /** Smith of the warding bell: topknot, big moustache and apron, a brass bell swinging from one hand and a hammer in the other. */
  'moonlit-33': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="enchanters">
        <Figure u={u} cloth="suit-enchanters" skin="skin-1" face="grin" tilt={4} lean={-3} broad={1.06} garment={garb.apron(u, 'portrait-cloth-mid')} front={<>{hair.shaved()}{hair.knot(u, 'hair-brown')}{hair.moustache('hair-brown', true)}</>} />
        <Raise u={u} side="left" x={37} y={41} cloth="suit-enchanters" skin="skin-1">
          {cel(u, 'bell', 'M-2.5 3 C-3 9 -10 13 -11.5 23 H11.5 C10 13 3 9 2.5 3 Z', 'gold', { rim: true, depth: 2 })}
          <circle cx="0" cy="25.5" r="2.4" style={solid('gold', 1)} />
          <path d="M-8 19.5 H8" style={stroke('ink', 1)} />
        </Raise>
        <path d="M24 56 q-3 4 0 8 M50 56 q3 4 0 8" style={stroke('specular', 1.5)} />
        <Raise u={u} x={84} y={59} cloth="suit-enchanters" skin="skin-1">
          <Haft d="M1 9 L-4 -15" color="hair-brown" width={2.4} />
          <path d="M-12 -18 L3 -21.5 L4.6 -13.5 L-10.4 -10 Z" style={solid('silver', DETAIL)} />
        </Raise>
      </Scene>
    );
  },

  /** Stall spell-teacher: a topknot and spectacles, a chalk slate of sparkle signs and a pointer wand. */
  'moonlit-36': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="enchanters">
        <Figure u={u} cloth="suit-enchanters" skin="skin-3" face="smile" tilt={-4} lean={3} garment={garb.lapels(u, 'moonlit-mid')} back={hair.bob(u, 'hair-black')} front={<>{hair.fringe(u, 'hair-black')}{wear.glasses()}{hair.knot(u, 'hair-black')}</>} />
        <Raise u={u} side="left" x={38} y={57} cloth="suit-enchanters" skin="skin-3">
          <Haft d="M-2 8 L2 -15" color="hair-brown" width={2} />
          <path d={sparkle(2.5, -19, 4.6)} style={solid('gold', 0.8)} />
        </Raise>
        <Raise u={u} x={85} y={58} cloth="suit-enchanters" skin="skin-3">
          <rect x="-11" y="-31" width="22" height="27" rx="1.5" style={solid('hair-brown', DETAIL)} />
          <rect x="-8.6" y="-28.6" width="17.2" height="22.2" style={solid('portrait-cloth-dark', 1)} />
          <path d={sparkle(-2, -20, 4.6)} style={fill('specular')} />
          <path d="M-5 -12 H5 M-5 -9 H2 M3 -26 l3 3 m0 -3 l-3 3" style={stroke('specular', 1)} />
        </Raise>
      </Scene>
    );
  },

  /** Spellcasting twins: two small moon-bunned casters, one dark-haired and one silver, sharing a spark between their hands. */
  'moonlit-38': (p) => {
    const u = p.uid;
    const v = `${u}-b`;
    return (
      <Scene p={p} suit="enchanters">
        <g transform="translate(-10.6 12.6) scale(0.86)">
          <Figure u={u} cloth="suit-enchanters" skin="skin-2" face="grin" tilt={7} lean={-3} broad={0.86} garment={garb.scarf(u, 'gold-soft')} back={hair.cap(u, 'hair-black')} front={<>{hair.bowl(u, 'hair-black')}{moonBun(u, 'hair-black', 'gold')}</>} />
        </g>
        <g transform="translate(27.4 12.6) scale(0.86)">
          <Figure u={v} cloth="moonlit-mid" skin="skin-2" face="smile" tilt={-7} lean={3} broad={0.86} garment={garb.scarf(v, 'suit-enchanters-tint')} back={hair.cap(v, 'hair-silver')} front={<>{hair.bowl(v, 'hair-silver')}{moonBun(v, 'hair-silver')}</>} />
        </g>
        <Glow id={`${u}-glow`} x={60} y={64} r={17} color="lantern-glow" />
        <path d={sparkle(60, 64, 7.5)} style={solid('gold', DETAIL)} />
        <path d={sparkle(60, 64, 3)} style={fill('specular')} />
        <Hand id={`${u}-hl`} x={52} y={78} skin="skin-2" />
        <Hand id={`${u}-hr`} x={68} y={78} skin="skin-2" />
      </Scene>
    );
  },
};
