import type { Draw } from '../SuitPortrait.tsx';
import { Bottle, DETAIL, Figure, Glow, Haft, Orb, Raise, Scene, cel, circle, fill, garb, hair, solid, sparkle, stroke, wear, type Token } from './kit.tsx';

/** Outlined bubbles or droplets: [x, y, r] each. */
const bubbles = (color: Token, ...at: [number, number, number][]) => (
  <g style={solid(color, 0.8)}>
    {at.map(([x, y, r]) => (
      <circle key={`${x} ${y}`} cx={x} cy={y} r={r} />
    ))}
  </g>
);

const SALTS: Token[] = ['suit-mercenaries', 'daylight-glow', 'gold', 'suit-hunters', 'suit-seers', 'suit-enchanters'];
const JAR = 'M-8 -28 Q-8 -30 -6 -30 H6 Q8 -30 8 -28 V-6 Q8 -4 6 -4 H-6 Q-8 -4 -8 -6 Z';

// Adventurers whose first Suit is Alchemists: goggles, glassware, brews and the things they are made from.
// Props stay inside x 23 to 97, clear of the cost coin and the Suit badges at the top corners, and above y 64,
// where the discount ribbon lies on a card that has one.
export const ALCHEMISTS: Record<string, Draw> = {
  /** Apprentice brewer: a small spiky-haired child in outsized goggles, a test tube foaming over. */
  'moonlit-02': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="alchemists">
        <Figure
          u={u}
          cloth="suit-alchemists"
          skin="skin-2"
          face="grin"
          tilt={6}
          lean={-4}
          broad={0.86}
          garment={garb.apron(u, 'card-body-daylight')}
          front={<>{hair.spikes(u, 'hair-auburn')}{wear.goggles('suit-alchemists-tint')}{<ellipse cx="51" cy="51.5" rx="3" ry="1.8" style={fill('ink', 0.3)} />}</>}
        />
        <Raise u={u} x={84} cloth="suit-alchemists" skin="skin-2">
          <g transform="rotate(12)">
            {cel(u, 'tube', 'M-3.5 -26 H3.5 V-6 A3.5 3.5 0 0 1 -3.5 -6 Z', 'card-box', { depth: 1.2 })}
            <path d="M-2.6 -17 H2.6 V-6 A2.6 2.6 0 0 1 -2.6 -6 Z" style={fill('charm')} />
            {bubbles('charm', [0, -28, 3.2], [-3.4, -31, 2.2], [3, -32, 2.6], [0.5, -36, 1.7])}
          </g>
        </Raise>
      </Scene>
    );
  },

  /** Rainbow-salt merchant: a fez and a handlebar moustache, holding up a jar of salt in coloured layers. */
  'moonlit-06': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="alchemists">
        <Figure
          u={u}
          cloth="suit-alchemists"
          skin="skin-3"
          face="smile"
          tilt={-4}
          lean={3}
          garment={<>{garb.open(u, 'skin-3')}{garb.beads('suit-enchanters')}</>}
          back={hair.locks('hair-black')}
          front={<>{hair.moustache('hair-black', true)}{wear.fez(u, 'suit-mercenaries', 'gold')}</>}
        />
        <Raise u={u} x={84} cloth="suit-alchemists" skin="skin-3">
          <path d={JAR} style={fill('card-box')} />
          {SALTS.map((c, i) => (
            <rect key={c} x="-7" y={-8.5 - 3.6 * i} width="14" height="3.7" style={fill(c)} />
          ))}
          <path d={JAR} style={stroke('ink', 2)} />
          <path d="M-4.6 -25 V-9" style={stroke('specular', 1.4, { strokeOpacity: 0.7 })} />
          <rect x="-9" y="-33.5" width="18" height="4.5" rx="1.5" style={solid('hair-brown', DETAIL)} />
        </Raise>
      </Scene>
    );
  },

  /** Battlefield medic: a bandaged brow, a herb tucked in the bandage, a plated shoulder and a red remedy. */
  'moonlit-08': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="alchemists">
        <Figure
          u={u}
          cloth="suit-alchemists"
          skin="skin-2"
          face="smirk"
          tilt={5}
          lean={-4}
          broad={1.04}
          garment={<>{garb.pad(u, 'portrait-cloth-mid')}{garb.strap('card-body-daylight')}</>}
          back={hair.cap(u, 'hair-black')}
          front={<>{hair.sweep(u, 'hair-black')}{wear.band('card-box')}{wear.feather('suit-hunters', 70, 37, 24)}</>}
        />
        <Raise u={u} x={82} cloth="suit-alchemists" skin="skin-2">
          <Bottle u={u} y={-3} r={7.5} glass="card-box" liquid="suit-mercenaries" />
          <path d="M-3.2 -11 H3.2 M0 -14.2 V-7.8" style={stroke('card-box', 1.8)} />
        </Raise>
      </Scene>
    );
  },

  /** Owner of the thousand-year pot: a bald, big-bearded elder with a ladle, his patched black cauldron at his side. */
  'moonlit-12': (p) => {
    const u = p.uid;
    return (
      <Scene
        p={p}
        suit="alchemists"
        over={
          <>
            {bubbles('suit-alchemists-tint', [34, 40, 2.2], [41, 36, 1.6], [45, 41, 2.4])}
            {cel(u, 'pot', 'M25 46 H51 C55 54 54 64 49 70 H27 C22 64 21 54 25 46 Z', 'portrait-cloth-dark', { rim: true, depth: 2 })}
            <ellipse cx="38" cy="46" rx="13" ry="3" style={solid('portrait-cloth-mid', DETAIL)} />
            <ellipse cx="38" cy="46" rx="10.5" ry="1.9" style={solid('suit-alchemists', 1)} />
            <path d="M30 54 l3 2 l-1.5 3 M46 55 l-2 4" style={stroke('portrait-cloth-neutral', 1)} />
          </>
        }
      >
        <Figure u={u} cloth="suit-alchemists" skin="skin-1" face="smile" tilt={-3} lean={2} back={hair.tufts(u, 'hair-silver')} front={<>{hair.bigBeard(u, 'hair-silver')}{hair.moustache('hair-silver', true)}</>} />
        <Raise u={u} x={86} y={52} cloth="suit-alchemists" skin="skin-1">
          <Haft d="M0 8 L0 -19" color="hair-brown" width={2.4} />
          {cel(u, 'ladle', 'M-6.5 -25 H6.5 A6.5 6.5 0 0 1 -6.5 -25 Z', 'portrait-cloth-neutral', { depth: 1.5 })}
          <path d="M-5 -24.6 H5" style={stroke('suit-alchemists', 1.6)} />
        </Raise>
      </Scene>
    );
  },

  /** Sage of the three elements: a close cream cap, both palms up, an orb of each Moonlit Suit afloat, one over the head. */
  'moonlit-14': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="alchemists">
        <Figure
          u={u}
          cloth="suit-alchemists"
          skin="skin-4"
          face="calm"
          tilt={-3}
          lean={2}
          garment={garb.high(u, 'card-body-daylight')}
          front={<>{hair.beard(u, 'hair-black')}{wear.dome(u, 'card-body-daylight')}{wear.band('gold')}</>}
        />
        <Raise u={u} side="left" x={30} y={66} cloth="suit-alchemists" skin="skin-4" open />
        <Raise u={u} x={90} y={66} cloth="suit-alchemists" skin="skin-4" open />
        <Orb u={u} k="seers" x={30} y={48} r={5.5} color="suit-seers" />
        <Orb u={u} k="enchanters" x={90} y={48} r={5.5} color="suit-enchanters" />
        <Orb u={u} k="alchemists" x={60} y={14.5} r={5} color="suit-alchemists" />
      </Scene>
    );
  },

  /** Dew collector: a neat bob and headband, tipping a dewy leaf with one hand, a vial of dew in the other. */
  'moonlit-17': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="alchemists">
        <Figure u={u} cloth="suit-alchemists" skin="skin-2" face="smile" tilt={5} lean={-3} broad={0.94} garment={garb.scarf(u, 'card-body-daylight')} back={hair.bob(u, 'hair-black')} front={<>{hair.parted(u, 'hair-black')}{wear.band('suit-alchemists-tint')}</>} />
        <Raise u={u} side="left" x={39} y={67} cloth="suit-alchemists" skin="skin-2">
          <g transform="rotate(-12)">
            {cel(u, 'leaf', 'M0 2 C-12 -6 -12 -22 -2 -30 C8 -22 10 -8 0 2 Z', 'suit-hunters', { rim: true, depth: 2 })}
            <path d="M0 0 L-2 -26" style={stroke('ink', 0.8)} />
            {bubbles('specular', [-4.5, -18, 2.2], [2.5, -11, 1.7])}
          </g>
        </Raise>
        <Raise u={u} x={84} y={68} cloth="suit-alchemists" skin="skin-2">
          <Bottle u={u} y={-3} r={6.5} glass="card-box" liquid="suit-seers-tint" />
        </Raise>
        <path d={sparkle(85, 41, 2.6)} style={fill('specular')} />
      </Scene>
    );
  },

  /** Poison-smoke trapper: a reed hat and a kerchief pulled down, a puff of smoke caught under a bell jar. */
  'moonlit-20': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="alchemists">
        <path d="M82 37 q-4 -5 1 -9 q5 -3 3 -8" style={stroke('bottle-brew', 1.6, { strokeOpacity: 0.55 })} />
        <Figure u={u} cloth="suit-alchemists" skin="skin-3" face="smirk" tilt={-5} lean={4} garment={garb.scarf(u, 'portrait-cloth-mid')} back={hair.locks('hair-brown')} front={wear.cone(u, 'daylight-awning-b', 'suit-alchemists')} />
        <Raise u={u} x={82} y={68} cloth="suit-alchemists" skin="skin-3">
          {cel(u, 'bell', 'M-9 -3 V-16 A9 9 0 0 1 9 -16 V-3 Z', 'card-box', { depth: 1.5 })}
          {cel(u, 'smoke', [circle(-3, -10, 3.4), circle(2.5, -14, 4), circle(3, -8, 3)].join(' '), 'bottle-brew', { union: true, depth: 1.2, outline: 0.8 })}
          <circle cx="0" cy="-27" r="2.2" style={solid('gold', 1)} />
          <rect x="-11" y="-4.5" width="22" height="3.6" rx="1.2" style={solid('hair-brown', DETAIL)} />
        </Raise>
      </Scene>
    );
  },

  /** Luck-potion brewer: a banded hat with a clover pin, a grin, and a glowing golden brew that sheds coins. */
  'moonlit-22': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="alchemists">
        <Figure
          u={u}
          cloth="suit-alchemists"
          skin="skin-1"
          face="grin"
          tilt={4}
          lean={-3}
          broad={1.05}
          garment={garb.lapels(u, 'gold')}
          back={hair.curls(u, 'hair-brown')}
          front={<>{hair.moustache('hair-brown', true)}{wear.brim(u, 'portrait-cloth-mid', 'gold')}{bubbles('suit-hunters', [64.5, 26.5, 1.7], [67.5, 26.5, 1.7], [64.5, 29.5, 1.7], [67.5, 29.5, 1.7])}</>}
        />
        <Raise u={u} side="left" x={38} y={68} cloth="suit-alchemists" skin="skin-1">
          <Glow id={`${u}-glow`} x={0} y={-12} r={17} color="lantern-glow" />
          <Bottle u={u} y={-3} r={8} glass="card-box" liquid="gold" />
          <path d={sparkle(0.5, -8.5, 3)} style={fill('specular')} />
          {bubbles('gold', [-10, -22, 2.4], [-11.5, -12, 1.9])}
        </Raise>
      </Scene>
    );
  },

  /** Perfume distiller: a swept ponytail with a flower in it, a faceted scent bottle with its squeeze bulb. */
  'moonlit-26': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="alchemists">
        <Figure
          u={u}
          cloth="suit-alchemists"
          skin="skin-1"
          face="calm"
          tilt={-5}
          lean={3}
          broad={0.92}
          garment={<>{garb.open(u, 'skin-1')}{garb.beads('charm')}</>}
          back={<>{hair.pony(u, 'hair-auburn')}{hair.cap(u, 'hair-auburn')}</>}
          front={<>{hair.sweep(u, 'hair-auburn')}{bubbles('charm', [49, 31, 2], [53, 31, 2], [51, 28, 2], [51, 34, 2])}{<circle cx="51" cy="31" r="1.5" style={solid('gold', 0.8)} />}{wear.earring('charm')}</>}
        />
        <Raise u={u} side="left" x={38} cloth="suit-alchemists" skin="skin-1">
          <path d="M-2.5 -22.5 Q-10 -24 -11.5 -16" style={stroke('ink', 1.2)} />
          {cel(u, 'bulb', circle(-12, -12.5, 3.6), 'suit-mercenaries', { depth: 1.2, outline: 1.25 })}
          {cel(u, 'scent', 'M-7 -4 L-9 -14 L-4 -20 H4 L9 -14 L7 -4 Z', 'charm', { depth: 2 })}
          <path d="M-4 -20 L-2 -13 L2 -13 L4 -20 M-2 -13 L-3 -5 M2 -13 L3 -5" style={stroke('rim', 0.8, { strokeOpacity: 0.8 })} />
          <rect x="-2.5" y="-24" width="5" height="4" style={solid('gold', DETAIL)} />
          <circle cx="0" cy="-26.5" r="2.6" style={solid('gold', 1)} />
          <path d={sparkle(1, -33, 2.4)} style={fill('specular')} />
        </Raise>
      </Scene>
    );
  },

  /** Herbal-liquor quartermaster: a broad, black-bearded trooper hefting a cloth-capped jar of steeping roots. */
  'moonlit-30': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="alchemists">
        <Figure
          u={u}
          cloth="suit-alchemists"
          skin="skin-3"
          face="grin"
          tilt={5}
          lean={-5}
          broad={1.1}
          garment={<>{garb.pad(u, 'portrait-cloth-mid')}{garb.strap('hair-brown')}</>}
          back={hair.cap(u, 'hair-black')}
          front={<>{hair.bigBeard(u, 'hair-black')}{hair.spikes(u, 'hair-black')}{wear.band('suit-mercenaries')}</>}
        />
        <Raise u={u} x={82} cloth="suit-alchemists" skin="skin-3">
          {cel(u, 'jar', 'M-8 -27 H8 V-5 Q8 -2 5 -2 H-5 Q-8 -2 -8 -5 Z', 'card-box', { depth: 1.5 })}
          <path d="M-7 -20 H7 V-5.5 Q7 -3 4.5 -3 H-4.5 Q-7 -3 -7 -5.5 Z" style={solid('daylight-glow', 1)} />
          <path d="M-3 -5 Q-4.5 -11 -1 -16 M-1.5 -10 Q2 -12 3 -18 M1 -6 Q4.5 -9 4.5 -13" style={stroke('hair-brown', 1.4)} />
          <path d="M-5 -18 V-9" style={stroke('specular', 1.2, { strokeOpacity: 0.7 })} />
          {cel(u, 'lid', 'M-10 -26 Q0 -35 10 -26 L9 -22.5 H-9 Z', 'suit-mercenaries', { depth: 1.2 })}
          <path d="M-8.6 -24.4 H8.6" style={stroke('card-body-daylight', 1)} />
        </Raise>
      </Scene>
    );
  },

  /** Medicine-bottle glassblower: goggles over a smith's bandana, a blowpipe with a glowing gather of glass. */
  'moonlit-32': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="alchemists">
        <Figure
          u={u}
          cloth="suit-alchemists"
          skin="skin-2"
          face="grin"
          tilt={6}
          lean={-4}
          garment={garb.apron(u, 'hair-brown')}
          back={hair.buns(u, 'hair-black')}
          front={<>{<ellipse cx="69.5" cy="51" rx="3" ry="1.8" style={fill('ink', 0.3)} />}{wear.bandana(u, 'suit-smiths')}{wear.goggles('suit-alchemists-tint')}</>}
        />
        <Raise u={u} side="left" x={42} y={70} cloth="suit-alchemists" skin="skin-2">
          <Haft d="M12 22 L-4 -18" color="silver" width={2.2} />
          <Orb u={u} k="gather" x={-5} y={-23} r={6.5} color="daylight-orb" glow="daylight-glow" />
          <path d={sparkle(-3, -21, 2.4)} style={fill('daylight-glow')} />
        </Raise>
      </Scene>
    );
  },

  /** Herb grinder: silver buns and spectacles, a stone mortar and pestle in one hand, a fresh sprig in the other. */
  'moonlit-35': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="alchemists">
        <Figure
          u={u}
          cloth="suit-alchemists"
          skin="skin-4"
          face="smile"
          tilt={-4}
          lean={3}
          broad={0.94}
          garment={garb.lapels(u, 'card-body-daylight')}
          back={<>{hair.buns(u, 'hair-silver')}{hair.cap(u, 'hair-silver')}</>}
          front={<>{hair.parted(u, 'hair-silver')}{wear.glasses()}</>}
        />
        <Raise u={u} side="left" x={38} y={62} cloth="suit-alchemists" skin="skin-4">
          <path d="M-8 -16 C-12 -21 -11 -26 -7 -28 C-4 -24 -4 -19 -6 -16 Z" style={solid('suit-hunters', 1)} />
          <Haft d="M1 -12 L7 -28" color="hair-brown" width={3.4} />
          {cel(u, 'mortar', 'M-13 -17 H13 C13 -8 9 -2 4 -2 H-4 C-9 -2 -13 -8 -13 -17 Z', 'portrait-cloth-neutral', { rim: true, depth: 2 })}
        </Raise>
        <Raise u={u} x={83} y={60} cloth="suit-alchemists" skin="skin-4">
          {wear.feather('suit-hunters', 0, 0, -22)}
          {wear.feather('suit-hunters', 0, 0, 14)}
        </Raise>
      </Scene>
    );
  },

  /** Cursed-bottle collector: a dark hood and a monocle, two small bottles in one hand, one sealed curse held high. */
  'moonlit-37': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="alchemists">
        <Figure
          u={u}
          cloth="suit-alchemists"
          skin="skin-1"
          face="smirk"
          tilt={-6}
          lean={4}
          garment={garb.strap('hair-brown')}
          back={wear.hoodBack(u, 'portrait-cloth-dark')}
          front={
            <>
              {hair.fringe(u, 'hair-silver')}
              {wear.hoodFront(u, 'portrait-cloth-dark')}
              <circle cx="55" cy="45" r="4.2" style={stroke('gold', 1.3)} />
              <path d="M51.5 47.5 Q49 54 50.5 60" style={stroke('gold', 0.8)} />
            </>
          }
        />
        <Raise u={u} side="left" x={33} y={62} cloth="suit-alchemists" skin="skin-1">
          <Bottle u={u} k="b1" x={-4.5} y={-3} r={4.4} glass="bottle-glass" liquid="bottle-brew" cork="bottle-cork" />
          <Bottle u={u} k="b2" x={4.5} y={-4} r={3.8} glass="bottle-glass" liquid="bottle-brew" cork="bottle-cork" />
        </Raise>
        <Raise u={u} x={87} cloth="suit-alchemists" skin="skin-1">
          <Glow id={`${u}-glow`} x={0} y={-12} r={17} color="charm" />
          <Bottle u={u} y={-3} r={8} glass="bottle-glass" liquid="bottle-brew" cork="bottle-cork" />
          <path d="M-3 -8 Q0 -13 4 -10 Q7 -7 4 -5 Q1 -3.5 0.5 -6" style={stroke('charm', 1.4)} />
          <path d="M-4 -26.5 Q0 -23.5 4 -26.5" style={stroke('danger-on-card', 1.2)} />
        </Raise>
      </Scene>
    );
  },
};
