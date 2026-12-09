import type { ReactNode } from 'react';
import type { Draw } from '../SuitPortrait.tsx';
import { Bottle, DETAIL, Figure, Glow, Haft, Hand, Raise, Scene, cel, circle, crescent, fill, garb, hair, solid, sparkle, star, stroke, wear } from './kit.tsx';

// Adventurers whose first Suit is Smiths: aprons, bandanas, hammers and the things they make.
// Props stay below the cost coin (top left) and the Suit badges (top right) that the card lays over the portrait,
// and on an adventurer with a discount the face, hand and prop stay above y 65, where the discount ribbon starts.

/** A line drawn twice, ink under colour, for thin metal parts. */
const wire = (d: string, color: string, width = 1.3) => (
  <>
    <path d={d} style={stroke('ink', width + 1.6)} />
    <path d={d} style={stroke(color, width)} />
  </>
);

/** One of a pair: a figure at four fifths of its size, `dx` to the side of the centre, raised so the face clears the discount ribbon. */
const half = (dx: number, node: ReactNode) => <g transform={`translate(${12 + dx} 4) scale(0.8)`}>{node}</g>;

/** The bellows' pear-shaped board, nozzle end to the right. */
const BOARD = 'M40 64 C40 55 54 54 62 58 L78 64 L78 66 L62 70 C54 74 40 73 40 64 Z';

export const SMITHS: Record<string, Draw> = {
  /** Cracked-bottle mender: spectacles and a pale bandana, holding up a bottle whose crack is mended in gold. */
  'daylight-02': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="smiths">
        <Figure u={u} cloth="suit-smiths" skin="skin-1" face="smile" tilt={-5} lean={3} garment={garb.apron(u, 'hair-brown')} back={hair.locks('hair-black')} front={<>{wear.bandana(u, 'daylight-awning-b')}{wear.glasses()}</>} />
        <Raise u={u} x={86} cloth="suit-smiths" skin="skin-1">
          <Bottle u={u} y={-3} r={8.5} glass="suit-seers-tint" liquid="charm" />
          {wire('M-4 -19.5 L1.5 -15.5 L-3 -11.5 L2.5 -7', 'gold')}
        </Raise>
        <path d={sparkle(94, 38, 2.4)} style={fill('gold')} />
      </Scene>
    );
  },

  /** Piggy-bank maker: a cloud of curls and a wide grin, a clay pig on the palm with a Silver coin dropping in. */
  'daylight-05': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="smiths">
        <Figure u={u} cloth="suit-smiths" skin="skin-2" face="grin" tilt={-6} lean={4} garment={garb.scarf(u, 'daylight-awning-b')} back={hair.curls(u, 'hair-brown')} front={hair.fringe(u, 'hair-brown')} />
        <Raise u={u} x={86} y={64} cloth="suit-smiths" skin="skin-2">
          <path d="M-8 -18 L-9.5 -24.5 L-3.5 -20 Z M8 -18 L9.5 -24.5 L3.5 -20 Z" style={solid('suit-mercenaries-tint', DETAIL)} />
          {cel(u, 'pig', 'M-11 -12 a11 9 0 1 0 22 0 a11 9 0 1 0 -22 0 Z', 'suit-mercenaries-tint', { depth: 2.5 })}
          <ellipse cx="0" cy="-10" rx="4.2" ry="3" style={solid('suit-mercenaries-tint', 1)} />
          <g style={fill('ink')}>
            <circle cx="-1.4" cy="-10" r="0.7" />
            <circle cx="1.4" cy="-10" r="0.7" />
            <circle cx="-5.5" cy="-14.5" r="1" />
            <circle cx="5.5" cy="-14.5" r="1" />
          </g>
          <path d="M-3 -20.6 h6" style={stroke('ink', 1.8)} />
          <circle cx="0" cy="-27.5" r="3.4" style={solid('silver', 1.2)} />
          <path d="M-1.2 -28.6 a2 2 0 0 1 2 -1" style={stroke('silver-shine', 0.9)} />
        </Raise>
      </Scene>
    );
  },

  /** Knife sharpener: a bald old hand with a handlebar moustache, a gleaming knife and a whetstone wheel on its post. */
  'daylight-08': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="smiths">
        <Figure u={u} cloth="suit-smiths" skin="skin-3" face="smirk" tilt={6} lean={-3} garment={garb.apron(u, 'portrait-cloth-dark')} back={hair.tufts(u, 'hair-silver')} front={hair.moustache('hair-silver', true)} />
        <Haft d="M31 55 V92" color="hair-brown" width={3.4} />
        {cel(u, 'wheel', circle(31, 54, 9.5), 'portrait-cloth-neutral', { rim: true })}
        <circle cx="31" cy="54" r="2.4" style={solid('hair-brown', DETAIL)} />
        <path d="M38 46 l3 -4 M40.5 50 l4 -1.5" style={stroke('specular', 1.5)} />
        <path d={sparkle(34, 41, 2.2)} style={fill('gold')} />
        <Raise u={u} x={85} y={61} cloth="suit-smiths" skin="skin-3">
          <path d="M-3 -5 L-3 -24 Q-2 -29 3.5 -31 L3.5 -5 Z" style={solid('silver', DETAIL)} />
          <path d="M-1 -8 V-23" style={stroke('silver-shine', 1.2)} />
          <Haft d="M0 6 L0 -4" color="hair-brown" width={4} />
          <path d={sparkle(4.5, -31, 3.2)} style={fill('specular')} />
        </Raise>
      </Scene>
    );
  },

  /** Market swordsmith: broad and bearded under a red bandana, holding up a blade still glowing from the forge. */
  'daylight-11': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="smiths">
        <Figure u={u} cloth="suit-smiths" skin="skin-4" face="grin" tilt={-4} lean={4} broad={1.1} garment={garb.apron(u, 'portrait-cloth-dark')} front={<>{hair.beard(u, 'hair-black')}{wear.bandana(u, 'suit-mercenaries')}</>} />
        <Raise u={u} x={85} cloth="suit-smiths" skin="skin-4">
          <Glow id={`${u}-glow`} x={0} y={-28} r={13} color="daylight-glow" />
          <path d="M-3 -7 L-3 -31 L0 -36 L3 -31 L3 -7 Z" style={solid('silver', DETAIL)} />
          <path d="M-3 -20 L-3 -31 L0 -36 L3 -31 L3 -20 Z" style={solid('daylight-glow', DETAIL)} />
          <path d="M0 -10 V-29" style={stroke('ink', 0.8)} />
          <Haft d="M0 6 L0 -5" color="hair-brown" />
          {wire('M-6 -6.5 H6', 'gold', 2.6)}
        </Raise>
      </Scene>
    );
  },

  /** Smith of spelled iron: long silver hair under a violet band, a hammer whose head glows with a rune. */
  'daylight-14': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="smiths">
        <Figure u={u} cloth="suit-smiths" skin="skin-4" face="calm" tilt={4} lean={-3} garment={garb.apron(u, 'portrait-cloth-mid')} back={hair.long(u, 'hair-silver')} front={<>{hair.parted(u, 'hair-silver')}{wear.band('suit-enchanters')}</>} />
        <Raise u={u} side="left" x={38} y={66} cloth="suit-smiths" skin="skin-4">
          <Glow id={`${u}-glow`} x={0} y={-23} r={16} color="charm" />
          <Haft d="M0 6 L0 -18" color="hair-brown" />
          {cel(u, 'hammer', 'M-9 -29 H9 V-18 H-9 Z', 'portrait-cloth-dark', { depth: 2 })}
          <path d="M-3 -27 L3 -23.5 L-3 -20 M0 -27 V-20" style={stroke('charm', 1.4)} />
        </Raise>
        <path d={sparkle(27, 56, 2.2)} style={fill('charm')} />
      </Scene>
    );
  },

  /** Moon-lantern maker: a black bob with a crescent pin, lifting a dark lantern cut with a glowing crescent. */
  'daylight-18': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="smiths">
        <Figure u={u} cloth="suit-smiths" skin="skin-1" face="smile" tilt={-5} lean={3} garment={garb.apron(u, 'hair-brown')} back={hair.bob(u, 'hair-black')} front={<>{hair.sweep(u, 'hair-black')}{wear.crescent(62, 28)}</>} />
        <Raise u={u} x={87} y={68} cloth="suit-smiths" skin="skin-1">
          <Glow id={`${u}-glow`} x={0} y={-16} r={18} color="lantern-glow" />
          <circle cx="0" cy="-30.5" r="2.2" style={stroke('ink', DETAIL)} />
          {cel(u, 'lantern', circle(0, -16, 10), 'moonlit-mid', { depth: 2 })}
          <path d={crescent(-1, -16, 6.4)} style={fill('lantern-glow')} />
          <rect x="-3.5" y="-28.5" width="7" height="3" rx="1" style={solid('gold', 1)} />
        </Raise>
      </Scene>
    );
  },

  /** The furnace pair: two smiths behind their furnace, lifting one white-hot ingot between them in the tongs. */
  'daylight-22': (p) => {
    const u = p.uid;
    const a = `${u}a`;
    const b = `${u}b`;
    return (
      <Scene
        p={p}
        suit="smiths"
        over={
          <>
            {cel(u, 'furnace', 'M22 72 H98 V92 H22 Z', 'portrait-cloth-dark', { rim: true })}
            <path d="M49 91 V83 a11 8 0 0 1 22 0 V91 Z" style={solid('daylight-glow', DETAIL)} />
            <path d="M55 91 Q55 84 60 80 Q65 84 65 91 Z" style={fill('gold')} />
            <Hand id={`${a}-hand`} x={54} y={59} skin="skin-2" r={5} />
            <Hand id={`${b}-hand`} x={66} y={59} skin="skin-4" r={5} />
          </>
        }
      >
        <Glow id={`${u}-glow`} x={60} y={20} r={17} color="daylight-glow" />
        <Haft d="M53 70 L58 22" color="portrait-cloth-neutral" width={1.8} />
        <Haft d="M67 70 L62 22" color="portrait-cloth-neutral" width={1.8} />
        {cel(u, 'ingot', 'M52 18 L66 16 L68 23 L54 25 Z', 'gold', { depth: 2 })}
        <path d="M55 19.6 L63 18.5" style={stroke('specular', 1.2)} />
        {half(-18, <Figure u={a} cloth="suit-smiths" skin="skin-2" face="grin" tilt={-5} lean={3} garment={garb.apron(a, 'hair-brown')} back={hair.bob(a, 'hair-black')} front={<>{hair.fringe(a, 'hair-black')}{wear.band('daylight-awning-b')}</>} />)}
        {half(18, <Figure u={b} cloth="hair-brown" skin="skin-4" face="smirk" tilt={5} lean={-3} garment={garb.apron(b, 'portrait-cloth-dark')} front={<>{hair.spikes(b, 'hair-silver')}{hair.beard(b, 'hair-silver')}</>} />)}
      </Scene>
    );
  },

  /** Forge apprentice: a small soot-cheeked youngster with spiky hair, squeezing a pear-shaped bellows over the coals. */
  'daylight-27': (p) => {
    const u = p.uid;
    return (
      <Scene
        p={p}
        suit="smiths"
        over={
          <>
            {cel(u, 'hearth', 'M18 79 H102 V92 H18 Z', 'portrait-cloth-dark', { rim: true })}
            <g style={solid('daylight-glow', 1)}>
              <circle cx="78" cy="79" r="3" />
              <circle cx="86" cy="78.5" r="3.6" />
              <circle cx="94" cy="79.5" r="2.6" />
            </g>
            <g transform="translate(12 4.3) scale(0.8)">
              <Haft d="M42 62 L31 59" color="hair-brown" width={3.4} />
              <Haft d="M42 71 L31 74" color="hair-brown" width={3.4} />
              {wire('M78 68 H90', 'silver', 2.4)}
              {cel(u, 'board2', BOARD, 'hair-brown', { transform: 'translate(0 6)' })}
              {cel(u, 'leather', BOARD, 'card-body-daylight', { transform: 'translate(0 3)', outline: DETAIL })}
              <path d="M45 72 v3 M51 72.5 v3 M57 72 v3 M63 70 v3 M69 68.4 v3 M75 66.6 v3" style={stroke('ink', 1)} />
              {cel(u, 'board', BOARD, 'hair-brown', { rim: true })}
              <circle cx="53" cy="64" r="2.6" style={fill('ink')} />
              <g style={solid('specular', 0.8)}>
                <circle cx="94" cy="65" r="2.4" />
                <circle cx="96" cy="71" r="1.6" />
                <circle cx="92.5" cy="59.5" r="1.3" />
              </g>
              <Hand id={`${u}-hl`} x={31} y={59} skin="skin-2" r={5} />
              <Hand id={`${u}-hr`} x={31} y={74} skin="skin-2" r={5} />
            </g>
          </>
        }
      >
        {/* raised 8 so the bellows fit under the chin and above y 65; the hearth hides where the shoulders end */}
        <g transform="translate(0 -8)">
          <Figure u={u} cloth="suit-smiths" skin="skin-2" face="grin" tilt={6} lean={-4} broad={0.86} garment={garb.apron(u, 'hair-brown')} front={<>{hair.spikes(u, 'hair-auburn')}{<ellipse cx="51" cy="50.5" rx="3" ry="1.8" style={fill('ink', 0.3)} />}</>} />
        </g>
      </Scene>
    );
  },

  /** Star-compass maker: a blue beret and a neat moustache, an open brass compass with a star over its needle. */
  'daylight-30': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="smiths">
        <Figure u={u} cloth="suit-smiths" skin="skin-3" face="smirk" tilt={7} lean={-4} garment={garb.lapels(u, 'card-body-daylight')} back={hair.cap(u, 'hair-brown')} front={<>{hair.moustache('hair-brown')}{wear.beret(u, 'suit-seers')}</>} />
        <Raise u={u} side="left" x={37} y={68} cloth="suit-smiths" skin="skin-3">
          <ellipse cx="0" cy="-28" rx="9" ry="3.4" style={solid('gold', DETAIL)} />
          {cel(u, 'compass', circle(0, -17, 9.5), 'gold', { depth: 2 })}
          <circle cx="0" cy="-17" r="6.8" style={solid('card-body-daylight', DETAIL)} />
          <path d="M0 -23 L2.2 -17 L-2.2 -17 Z" style={fill('danger-on-card')} />
          <path d="M0 -11 L2.2 -17 L-2.2 -17 Z" style={fill('suit-seers')} />
          <circle cx="0" cy="-17" r="1" style={fill('ink')} />
          <path d={star(0, -37, 4.2)} style={solid('gold', 1)} />
        </Raise>
      </Scene>
    );
  },

  /** Cauldron maker: a leather cap and a red moustache, tapping the rim of a squat black cauldron that already bubbles. */
  'daylight-32': (p) => {
    const u = p.uid;
    return (
      <Scene
        p={p}
        suit="smiths"
        over={
          <>
            {cel(u, 'bench', 'M18 77 H102 V92 H18 Z', 'hair-brown', { rim: true })}
            <path d="M48 66 L45 77 M60 66 V77 M72 66 L75 77" style={stroke('ink', 2.6)} />
            {cel(u, 'cauldron', 'M43 55 H77 C81 59 80 65 75 67 H45 C40 65 39 59 43 55 Z', 'portrait-cloth-dark', { rim: true })}
            {wire('M41 55 H79', 'portrait-cloth-neutral', 2.6)}
            <g style={solid('suit-alchemists', 1)}>
              <circle cx="52" cy="51" r="2.6" />
              <circle cx="60" cy="49.5" r="1.9" />
              <circle cx="67.5" cy="51" r="3" />
            </g>
            <g style={fill('specular')}>
              <circle cx="51" cy="50" r="0.8" />
              <circle cx="66.5" cy="50" r="0.9" />
            </g>
          </>
        }
      >
        {/* raised 10 so the cauldron fits under the chin and above y 65; the bench hides where the shoulders end */}
        <g transform="translate(0 -10)">
          <Figure u={u} cloth="suit-smiths" skin="skin-1" face="grin" tilt={-3} lean={2} garment={garb.apron(u, 'hair-brown')} back={hair.tufts(u, 'hair-auburn')} front={<>{hair.moustache('hair-auburn', true)}{wear.dome(u, 'hair-brown')}</>} />
        </g>
        <Raise u={u} side="left" x={36} y={58} cloth="suit-smiths" skin="skin-1">
          <Haft d="M0 6 L0 -12" color="hair-brown" />
          {cel(u, 'hammer', 'M-7.5 -20 H7.5 V-12 H-7.5 Z', 'silver', { depth: 2 })}
        </Raise>
      </Scene>
    );
  },

  /** Wand-staff maker: beaded braids and a violet band, a tall carved staff with a charm crystal, shavings on the bench. */
  'daylight-35': (p) => {
    const u = p.uid;
    return (
      <Scene
        p={p}
        suit="smiths"
        over={
          <>
            {cel(u, 'bench', 'M18 77 H102 V92 H18 Z', 'hair-brown', { rim: true })}
            <path d="M52 77 q3 -5 7 -1 q1 3 -2 3 M68 77 q4 -4 7 0 M80 77 q2 -3 5 -1" style={stroke('ink', 2.8)} />
            <path d="M52 77 q3 -5 7 -1 q1 3 -2 3 M68 77 q4 -4 7 0 M80 77 q2 -3 5 -1" style={stroke('card-body-daylight', 1.4)} />
          </>
        }
      >
        {/* raised 10 so the whole face shows above the discount ribbon (below y 65); the bench hides where the shoulders end */}
        <g transform="translate(0 -10)">
          <Figure u={u} cloth="suit-smiths" skin="skin-3" face="calm" tilt={5} lean={-3} garment={<>{garb.apron(u, 'hair-brown')}{garb.beads('suit-enchanters')}</>} back={hair.braids(u, 'hair-black')} front={<>{hair.parted(u, 'hair-black')}{wear.band('suit-enchanters')}</>} />
        </g>
        <Raise u={u} side="left" x={35} y={58} cloth="suit-smiths" skin="skin-3">
          <Glow id={`${u}-glow`} x={5.5} y={-41} r={14} color="charm" />
          <Haft d="M-2.8 32 L4.6 -33" color="hair-brown" />
          <path d="M-0.5 -30 Q-1 -39 5.5 -33 Q12 -39 11 -29" style={stroke('ink', 2.4)} />
          <path d="M5.5 -50 L10 -41.5 L5.5 -33 L1 -41.5 Z" style={solid('charm', DETAIL)} />
          <path d="M4 -44 L3 -41" style={stroke('specular', 1)} />
        </Raise>
        <path d={sparkle(28, 46, 2)} style={fill('charm')} />
      </Scene>
    );
  },

  /** The master smith: a great silver beard under a leather cap, a gold star on it and a gold-headed hammer at the shoulder. */
  'daylight-37': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="smiths">
        <Figure
          u={u}
          cloth="suit-smiths"
          skin="skin-2"
          face="calm"
          tilt={-3}
          lean={3}
          broad={1.12}
          garment={garb.apron(u, 'portrait-cloth-dark')}
          back={hair.cap(u, 'hair-silver')}
          front={<>{hair.bigBeard(u, 'hair-silver')}{hair.moustache('hair-silver', true)}{wear.dome(u, 'hair-brown')}{<path d={star(60, 29.5, 3.4)} style={solid('gold', 1)} />}</>}
        />
        <Raise u={u} x={80} y={64} cloth="suit-smiths" skin="skin-2">
          <Haft d="M-12 30 L6 -15" color="hair-brown" />
          <g transform="translate(7 -18) rotate(22)">
            <rect x="-10" y="-6" width="20" height="12" rx="2" style={solid('gold')} />
            <rect x="-9" y="-5" width="18" height="2.6" rx="1.3" style={fill('specular', 0.7)} />
          </g>
        </Raise>
      </Scene>
    );
  },

  /** Tinker of a hundred stalls: a wide travelling hat, a strap hung with keys and a pan held up for sale. */
  'daylight-39': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="smiths">
        <Figure u={u} cloth="suit-smiths" skin="skin-4" face="grin" tilt={4} lean={-3} garment={garb.strap('hair-brown')} back={hair.locks('hair-black')} front={<>{hair.moustache('hair-black')}{wear.disc(u, 'daylight-awning-b')}</>} />
        {wire('M50 71 a3.2 3.2 0 1 0 0.1 0 M49 77 L46 85 M51.5 77 L53 84', 'gold')}
        <Raise u={u} x={85} cloth="suit-smiths" skin="skin-4">
          <Haft d="M0 5 L0 -11" color="portrait-cloth-dark" />
          {cel(u, 'pan', circle(0, -20, 9.5), 'portrait-cloth-neutral', { depth: 2 })}
          <circle cx="0" cy="-20" r="6.4" style={solid('silver', 1)} />
          <path d="M-4 -22 Q-3 -25 0 -25.6" style={stroke('specular', 1.2)} />
        </Raise>
      </Scene>
    );
  },
};
