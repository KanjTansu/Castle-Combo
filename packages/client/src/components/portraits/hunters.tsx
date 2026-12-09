import type { Draw } from '../SuitPortrait.tsx';
import { Bottle, DETAIL, Figure, Glow, Haft, Hand, Raise, Scene, cel, circle, fill, garb, hair, solid, sparkle, star, stroke, wear } from './kit.tsx';

// Adventurers whose first Suit is Hunters: reed hats, hoods, furs and whatever the forest gave them to carry.
// Props stay under the cost coin (top left) and the Suit badges (top right) of the card.
export const HUNTERS: Record<string, Draw> = {
  /** Generous young hunter: the reed hat and a quiver, holding out an open purse of silver. */
  'daylight-01': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="hunters">
        <path d="M37 66 L40 49 M41 67 L45 51" style={stroke('ink', 1.4)} />
        <path d="M38 55 L40 48 L43 55 Z M43 57 L45 50 L48 57 Z" style={solid('suit-hunters-tint', 1)} />
        {cel(u, 'quiver', 'M29 92 L34 62 L46 65 L43 92 Z', 'hair-brown', { depth: 2 })}
        <Figure u={u} cloth="suit-hunters" skin="skin-2" face="grin" tilt={5} lean={-4} garment={garb.strap('hair-brown')} back={hair.locks('hair-black')} front={wear.cone(u, 'daylight-awning-b', 'suit-hunters')} />
        <Raise u={u} x={84} y={65} cloth="suit-hunters" skin="skin-2">
          <circle cx="-3.5" cy="-21" r="4" style={solid('silver', 1)} />
          <circle cx="3.5" cy="-23" r="4" style={solid('silver', 1)} />
          {cel(u, 'purse', 'M-7 -2 C-11 -11 -6 -16 -4 -19 L4 -19 C6 -16 11 -11 7 -2 Z', 'daylight-edge', { depth: 2 })}
          <path d="M-5 -16.5 H5" style={stroke('ink', DETAIL)} />
          <path d={sparkle(9, -29, 2.4)} style={fill('specular')} />
        </Raise>
      </Scene>
    );
  },

  /** Trapper partners: a fur hat and a headband shoulder to shoulder, a rope snare held between them. */
  'daylight-04': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="hunters">
        <g transform="translate(-17 4)">
          <Figure u={u} cloth="suit-hunters" skin="skin-3" face="smirk" tilt={-5} lean={3} broad={0.8} front={<>{hair.moustache('hair-black')}{wear.fur(u, 'hair-brown')}</>} />
        </g>
        <g transform="translate(17 0)">
          <Figure u={`${u}b`} cloth="daylight-mid" skin="skin-1" face="grin" tilt={5} lean={-3} broad={0.8} back={hair.cap(`${u}b`, 'hair-auburn')} front={<>{hair.fringe(`${u}b`, 'hair-auburn')}{wear.band('suit-hunters')}{wear.feather('suit-hunters-tint', 69, 36, 18)}</>} />
        </g>
        <path d="M60 52 V58" style={stroke('ink', 4.4)} />
        <circle cx="60.5" cy="47.5" r="4.6" style={stroke('ink', 4.4)} />
        <circle cx="60.5" cy="47.5" r="4.6" style={stroke('daylight-awning-b', 2.4)} />
        <path d="M60 52 V58" style={stroke('daylight-awning-b', 2.4)} />
        <Hand id={`${u}-hand`} x={60} y={59} skin="skin-3" />
      </Scene>
    );
  },

  /** Longbow master: a wide flat hat and a short beard, a longbow taller than he is in the right hand. */
  'daylight-07': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="hunters">
        <Figure u={u} cloth="suit-hunters" skin="skin-3" face="calm" tilt={-4} lean={3} broad={1.04} garment={garb.strap('hair-brown')} back={hair.cap(u, 'hair-brown')} front={<>{hair.beard(u, 'hair-brown')}{hair.moustache('hair-brown')}{wear.disc(u, 'daylight-awning-b')}{wear.feather('suit-hunters', 66, 29, 24)}</>} />
        <Raise u={u} x={86} y={60} cloth="suit-hunters" skin="skin-3">
          <path d="M-8 30 L-8 -56" style={stroke('ink', 0.9)} />
          <Haft d="M-8 30 Q9 -13 -8 -56" color="hair-brown" width={3.2} />
          <path d="M-1.5 -8 Q0 -22 -3 -36" style={stroke('specular', 1)} />
        </Raise>
      </Scene>
    );
  },

  /** North Star hunter: a peaked hood and a Seers scarf, a palm raised to the star that leads the way. */
  'daylight-10': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="hunters">
        <Glow id={`${u}-glow`} x={44} y={16} r={15} color="lantern-glow" />
        <Figure u={u} cloth="suit-hunters" skin="skin-2" face="smile" tilt={-6} lean={4} garment={garb.scarf(u, 'suit-seers')} back={wear.hoodBack(u, 'daylight-deep', true)} front={<>{hair.sweep(u, 'hair-black')}{wear.hoodFront(u, 'daylight-deep')}</>} />
        <path d={star(44, 16, 8)} style={solid('gold', DETAIL)} />
        <path d={star(44, 16, 3.4)} style={fill('specular', 0.9)} />
        <Raise u={u} side="left" x={35} y={55} cloth="suit-hunters" skin="skin-2" open />
      </Scene>
    );
  },

  /** Pelt seller: a fur hat, a fur collar and a handlebar moustache, holding up a stretched hide. */
  'daylight-13': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="hunters">
        <Figure u={u} cloth="suit-hunters" skin="skin-2" face="smile" tilt={4} lean={-3} broad={1.06} garment={garb.ruff(u, 'hair-silver')} front={<>{hair.moustache('hair-brown', true)}{wear.fur(u, 'hair-brown')}</>} />
        <Raise u={u} x={82} y={57} cloth="suit-hunters" skin="skin-2">
          {cel(u, 'hide', 'M-3 -33 H3 L5 -28 L12 -31 V-24 L7 -21 V-13 L12 -10 V-4 L5 -7 L0 -2 L-5 -7 L-12 -4 V-10 L-7 -13 V-21 L-12 -24 V-31 L-5 -28 Z', 'hair-auburn', { depth: 2 })}
          <path d="M-3.5 -25 Q0 -23 3.5 -25 M-3.5 -19 Q0 -17 3.5 -19 M-3.5 -13 Q0 -11 3.5 -13" style={stroke('hair-brown', DETAIL)} />
        </Raise>
      </Scene>
    );
  },

  /** Watchtower keeper: a kettle hat behind the battlements, a signal horn raised to sound the hour. */
  'daylight-16': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="hunters">
        <Figure u={u} cloth="suit-hunters" skin="skin-4" face="calm" tilt={3} lean={-2} garment={garb.high(u, 'daylight-deep')} front={<>{hair.moustache('hair-silver', true)}{wear.helm(u, 'silver', true)}</>} />
        <Raise u={u} x={85} y={59} cloth="suit-hunters" skin="skin-4">
          {cel(u, 'horn', 'M-2.5 4 C-2 -9 -6 -19 -13 -26 L-4 -31 C1 -22 3.5 -10 3.5 4 Z', 'daylight-awning-b', { depth: 2 })}
          <path d="M-13 -26 L-4 -31" style={stroke('ink', 3.6)} />
          <path d="M-13 -26 L-4 -31" style={stroke('gold', 1.8)} />
          <path d="M-5.5 -14 L2 -16.5" style={stroke('daylight-deep', 1.6)} />
        </Raise>
        {cel(u, 'wall', 'M16 92 V64 H29 V70 H41 V64 H54 V70 H66 V64 H79 V70 H91 V64 H104 V92 Z', 'portrait-cloth-neutral', { rim: true, depth: 2 })}
      </Scene>
    );
  },

  /** Forest mushroom picker: an Alchemists-green headscarf, a red-capped mushroom held up, more in the basket. */
  'daylight-19': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="hunters">
        <Figure u={u} cloth="suit-hunters" skin="skin-1" face="smile" tilt={-5} lean={3} back={wear.scarfBack(u, 'suit-alchemists')} front={<>{hair.parted(u, 'hair-auburn')}{wear.dome(u, 'suit-alchemists')}{wear.chinKnot('suit-alchemists')}</>} />
        <Raise u={u} side="left" x={37} y={65} cloth="suit-hunters" skin="skin-1">
          <path d="M-2.8 2 V-13 H2.8 V2 Z" style={solid('card-body-daylight', DETAIL)} />
          {cel(u, 'cap', 'M-12 -11 C-12 -25 12 -25 12 -11 Q0 -8 -12 -11 Z', 'suit-mercenaries', { depth: 2 })}
          <g style={fill('specular')}>
            <circle cx="-5" cy="-16" r="1.8" />
            <circle cx="2" cy="-18.5" r="1.5" />
            <circle cx="6.5" cy="-14" r="1.3" />
          </g>
        </Raise>
        <path d="M70 64 a5 4.5 0 0 1 10 0 Z" style={solid('suit-mercenaries', DETAIL)} />
        <path d="M79 64 a4.5 4 0 0 1 9 0 Z" style={solid('daylight-awning-b', DETAIL)} />
        {cel(u, 'basket', 'M63 92 L62 64 H93 L92 92 Z', 'hair-brown', { rim: true, depth: 2 })}
        <path d="M70 65 V92 M78 65 V92 M86 65 V92" style={stroke('ink', 0.8)} />
      </Scene>
    );
  },

  /** Forager: a bandana, a pack basket of leaves on the back and a bottle of wild honey held up. */
  'daylight-21': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="hunters">
        {wear.feather('suit-hunters', 39, 52, -16)}
        {wear.feather('suit-alchemists', 46, 51, 4)}
        {wear.feather('suit-hunters', 78, 52, 14)}
        {cel(u, 'pack', 'M35 92 L32 51 H88 L85 92 Z', 'daylight-edge', { rim: true })}
        <path d="M33 58 H87 M34 66 H86" style={stroke('daylight-deep', DETAIL)} />
        <Figure u={u} cloth="suit-hunters" skin="skin-4" face="grin" tilt={6} lean={-4} back={hair.bob(u, 'hair-black')} front={wear.bandana(u, 'daylight-awning-b')} />
        <path d="M47 66 L44 91 M73 66 L76 91" style={stroke('ink', 4.6)} />
        <path d="M47 66 L44 91 M73 66 L76 91" style={stroke('hair-brown', 2.6)} />
        <Raise u={u} x={85} y={67} cloth="suit-hunters" skin="skin-4">
          <Bottle u={u} y={-3} r={7.5} glass="card-box" liquid="gold" />
        </Raise>
      </Scene>
    );
  },

  /** Spell-hawk hunter: a ponytail and an Enchanters band, a glowing hawk perched on the left fist. */
  'daylight-24': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="hunters">
        <Figure u={u} cloth="suit-hunters" skin="skin-2" face="smirk" tilt={-6} lean={4} garment={garb.strap('hair-brown')} back={<>{hair.pony(u, 'hair-auburn')}{hair.cap(u, 'hair-auburn')}</>} front={<>{hair.sweep(u, 'hair-auburn')}{wear.band('suit-enchanters')}</>} />
        <Raise u={u} side="left" x={40} y={64} cloth="suit-hunters" skin="skin-2">
          <Glow id={`${u}-glow`} x={0} y={-16} r={17} color="charm" />
          <path d="M-4 -4 L-9 5 L-2 3 Z" style={solid('suit-enchanters', DETAIL)} />
          {cel(u, 'hawk', 'M-5 -3 C-10 -12 -7 -25 1 -27 C6 -27 8.5 -23 7.5 -18 C7 -11 4 -6 0 -3 Z', 'suit-enchanters', { depth: 2 })}
          <path d="M-6 -17 C-3 -19 2 -15 2 -8 C-1 -6 -4 -6 -6 -9 Z" style={solid('charm', 1)} />
          <path d="M7.4 -22.5 l5 1.8 l-5 1.8 Z" style={solid('gold', 1)} />
          <circle cx="3.6" cy="-22.5" r="1.5" style={solid('specular', 0.8)} />
          <path d={sparkle(11, -31, 2.6)} style={fill('charm')} />
          <path d={sparkle(-11, -27, 1.8)} style={fill('specular')} />
        </Raise>
      </Scene>
    );
  },

  /** Slingshot kid: spiky hair, a big grin and a forked slingshot drawn back with a pebble in it. */
  'daylight-26': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="hunters">
        <Figure u={u} cloth="suit-hunters" skin="skin-2" face="grin" tilt={-7} lean={5} broad={0.84} garment={garb.scarf(u, 'daylight-awning-b')} back={hair.cap(u, 'hair-auburn')} front={hair.spikes(u, 'hair-auburn')} />
        <Raise u={u} x={84} y={62} cloth="suit-hunters" skin="skin-2">
          <Haft d="M0 6 L0 -9 L-8 -22 M0 -9 L8 -22" color="hair-brown" width={2.6} />
          <path d="M-8 -22 L0 -14 L8 -22" style={stroke('danger-on-card', 1.4)} />
          <circle cx="0" cy="-14" r="2.6" style={solid('silver', 1)} />
        </Raise>
        <path d={sparkle(73, 33, 2.4)} style={fill('charm')} />
      </Scene>
    );
  },

  /** Hunter who waits for the right hour: a reed hat with a Seers band, spectacles and an hourglass. */
  'daylight-29': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="hunters">
        <Figure u={u} cloth="suit-hunters" skin="skin-1" face="calm" tilt={4} lean={-3} garment={garb.beads('suit-seers')} back={hair.locks('hair-silver')} front={<>{hair.beard(u, 'hair-silver')}{wear.glasses()}{wear.cone(u, 'daylight-awning-b', 'suit-seers')}{wear.crescent(57, 22)}</>} />
        <Raise u={u} side="left" x={38} y={66} cloth="suit-hunters" skin="skin-1">
          <g transform="translate(0 -4)">
            <path d="M-5.5 -23.6 H5.5 L1 -14 L5.5 -4 H-5.5 L-1 -14 Z" style={solid('card-box', DETAIL)} />
            <path d="M-3.4 -19.5 H3.4 L0.7 -14.6 H-0.7 Z M-4.4 -4.4 H4.4 L0 -10 Z" style={fill('daylight-edge')} />
            <path d="M-7.5 -25 H7.5 M-7.5 -3 H7.5" style={stroke('ink', 4.2)} />
            <path d="M-7.5 -25 H7.5 M-7.5 -3 H7.5" style={stroke('gold', 2.2)} />
          </g>
        </Raise>
      </Scene>
    );
  },

  /** Solitary hunter: a deep hood and a broad beard, everything he owns in a bundle on a stick. */
  'daylight-33': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="hunters">
        <Haft d="M68 92 L88 44" color="hair-brown" />
        {cel(u, 'bundle', circle(87, 39, 9), 'daylight-awning-b', { depth: 2.5 })}
        <path d="M82 31 L87 35 L93 31" style={stroke('ink', DETAIL)} />
        <path d="M83 41 h5 v5 h-5 Z" style={solid('suit-mercenaries-tint', 1)} />
        <Figure u={u} cloth="suit-hunters" skin="skin-3" face="calm" tilt={-3} lean={2} broad={1.04} back={wear.hoodBack(u, 'portrait-cloth-dark')} front={<>{hair.bigBeard(u, 'hair-brown')}{wear.hoodFront(u, 'portrait-cloth-dark')}</>} />
        <Hand id={`${u}-hand`} x={81.5} y={59} skin="skin-3" />
      </Scene>
    );
  },

  /** Leader of the hunt: a plumed brim hat and a black handlebar moustache, a spear flying the hunt's pennant. */
  'daylight-36': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="hunters">
        <Figure u={u} cloth="suit-hunters" skin="skin-2" face="smirk" tilt={5} lean={-4} broad={1.08} garment={garb.lapels(u, 'daylight-deep')} back={hair.locks('hair-black')} front={<>{hair.moustache('hair-black', true)}{wear.brim(u, 'daylight-deep', 'gold')}{wear.feather('suit-mercenaries', 52, 28, -22)}</>} />
        <Raise u={u} x={85} y={63} cloth="suit-hunters" skin="skin-2">
          <Haft d="M0 28 L0 -33" color="hair-brown" />
          <path d="M-3.6 -32 L0 -46 L3.6 -32 Z" style={solid('silver')} />
          <path d="M1 -30 L12 -24.5 L1 -19 Z" style={solid('suit-hunters', DETAIL)} />
        </Raise>
      </Scene>
    );
  },
};
