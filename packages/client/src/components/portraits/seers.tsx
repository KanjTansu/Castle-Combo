import type { Draw } from '../SuitPortrait.tsx';
import { DETAIL, Figure, Glow, Haft, Hand, Orb, Raise, Scene, cel, circle, crescent, fill, garb, hair, solid, sparkle, star, stroke, wear } from './kit.tsx';

// Adventurers whose first Suit is Seers: head wraps, stars, crescents and things to read the night with.
export const SEERS: Record<string, Draw> = {
  /** Star-lantern keeper: a hooded elder carrying a star lantern on a hooked pole. */
  'moonlit-01': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="seers">
        <Figure u={u} cloth="suit-seers" skin="skin-2" face="calm" tilt={-4} lean={3} garment={garb.stars()} back={wear.hoodBack(u, 'moonlit-mid', true)} front={<>{hair.parted(u, 'hair-silver')}{wear.hoodFront(u, 'moonlit-mid')}</>} />
        <Raise u={u} x={85} cloth="suit-seers" skin="skin-2">
          <Haft d="M0 16 L0 -40 Q0 -47 -7 -47" color="hair-brown" width={2.4} />
          <path d="M-8 -47 V-42" style={stroke('ink', DETAIL)} />
          <Glow id={`${u}-glow`} x={-8} y={-33} r={15} color="lantern-glow" />
          <path d={star(-8, -33, 9.5)} style={solid('gold', DETAIL)} />
          <path d={star(-8, -33, 4)} style={fill('specular', 0.9)} />
        </Raise>
      </Scene>
    );
  },

  /** Moon-card reader: the tall Seers wrap, fanning three crescent cards in the left hand. */
  'moonlit-04': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="seers">
        <Figure
          u={u}
          cloth="suit-seers"
          skin="skin-3"
          face="smirk"
          tilt={5}
          lean={-4}
          garment={<>{garb.open(u, 'skin-3')}{<path d={crescent(59, 73, 3.4)} style={solid('gold', 1)} />}</>}
          back={hair.long(u, 'hair-black')}
          front={<>{wear.twist(u, 'moonlit-mid')}{wear.dome(u, 'moonlit-mid')}{wear.crescent(54, 28)}{wear.earring('suit-seers')}</>}
        />
        <Raise u={u} side="left" cloth="suit-seers" skin="skin-3">
          {[-34, 0, 34].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <rect x="-6" y="-27" width="12" height="18" rx="1.8" style={solid('card-box', DETAIL)} />
              <path d={crescent(-0.6, -18, 3.8)} style={fill('suit-seers')} />
            </g>
          ))}
        </Raise>
      </Scene>
    );
  },

  /** Palm reader: a bald, bearded reader in spectacles, holding up an open palm with its lines marked. */
  'moonlit-07': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="seers">
        <Figure u={u} cloth="suit-seers" skin="skin-1" face="smile" tilt={-5} lean={4} garment={garb.scarf(u, 'moonlit-mid')} back={hair.tufts(u, 'hair-silver')} front={<>{hair.beard(u, 'hair-silver')}{wear.glasses()}</>} />
        <Raise u={u} x={86} y={54} cloth="suit-seers" skin="skin-1" open />
        <path d="M82 54 Q86 51 90.5 53.5 M82.5 58 Q86.5 55 90 58.5 M86 52 Q84.5 57 87 60.5" style={stroke('danger-on-card', 1)} />
        <path d={sparkle(97, 40, 2.4)} style={fill('gold')} />
      </Scene>
    );
  },

  /** Shooting-star tracker: a reed hat with a Seers band and a brass spyglass trained on a falling star. */
  'moonlit-10': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="seers">
        <path d="M33 43.5 L27 37.5 M30.5 48.5 L25 44.5" style={stroke('gold', DETAIL, { strokeOpacity: 0.7 })} />
        <path d={star(38, 50, 6.5)} style={solid('gold', 1)} />
        <Figure u={u} cloth="suit-seers" skin="skin-2" face="grin" tilt={6} lean={-4} garment={garb.strap('hair-brown')} back={hair.locks('hair-black')} front={wear.cone(u, 'daylight-awning-b', 'suit-seers')} />
        <Raise u={u} x={80} y={62} cloth="suit-seers" skin="skin-2">
          <g transform="rotate(-84)">
            {cel(u, 'tube', 'M-6 -4.5 H16 V4.5 H-6 Z', 'gold', { depth: 1.5 })}
            {cel(u, 'tube2', 'M16 -3.4 H30 V3.4 H16 Z', 'daylight-awning-b', { depth: 1.2 })}
            <path d="M30 -4.4 V4.4" style={stroke('ink', 2.6)} />
          </g>
        </Raise>
      </Scene>
    );
  },

  /** Exiled royal astrologer: a tall court hat, a long white beard and a brass ring of the heavens. */
  'moonlit-11': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="seers">
        <Figure u={u} cloth="suit-seers" skin="skin-1" face="calm" tilt={-3} lean={3} garment={garb.high(u, 'moonlit-mid')} back={hair.cap(u, 'hair-silver')} front={<>{hair.longBeard(u, 'hair-silver')}{hair.moustache('hair-silver', true)}{wear.tall(u, 'moonlit-mid')}</>} />
        <Raise u={u} side="left" x={34} y={68} cloth="suit-seers" skin="skin-1">
          <circle cx="0" cy="-15" r="9.5" style={stroke('ink', 4.4)} />
          <circle cx="0" cy="-15" r="9.5" style={stroke('gold', 2.4)} />
          <ellipse cx="0" cy="-15" rx="9.5" ry="3.6" transform="rotate(-28 0 -15)" style={stroke('ink', DETAIL)} />
          <path d={star(0, -15, 3.2)} style={solid('specular', 0.8)} />
          <path d="M0 -5 V0" style={stroke('ink', 2.4)} />
        </Raise>
      </Scene>
    );
  },

  /** Old mother of the true sight: a headscarf with a painted eye, eyes closed over a glowing glass ball. */
  'moonlit-15': (p) => {
    const u = p.uid;
    return (
      <Scene
        p={p}
        suit="seers"
        over={
          // in front of the bottom fade, which would dim the ball
          <>
            <Orb u={u} x={60} y={68} r={8.5} color="suit-seers-tint" />
            <path d={sparkle(61, 69, 3.2)} style={fill('suit-seers')} />
            <Hand id={`${u}-hl`} x={47} y={74} skin="skin-4" />
            <Hand id={`${u}-hr`} x={73} y={74} skin="skin-4" />
          </>
        }
      >
        <Figure
          u={u}
          cloth="suit-seers"
          skin="skin-4"
          face="calm"
          tilt={3}
          lean={-2}
          back={wear.scarfBack(u, 'moonlit-mid')}
          front={
            <>
              {hair.parted(u, 'hair-silver')}
              {wear.dome(u, 'moonlit-mid')}
              {wear.chinKnot('moonlit-mid')}
              <path d="M55 29.5 Q60 25 65 29.5 Q60 34 55 29.5 Z" style={solid('gold', 1)} />
              <circle cx="60" cy="29.5" r="1.5" style={fill('ink')} />
            </>
          }
        />
      </Scene>
    );
  },

  /** Guard whose dreams come true: dozing under a kettle hat with a star nightcap, spear at the shoulder. */
  'moonlit-19': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="seers">
        <Haft d="M92 92 L85 26" color="hair-brown" />
        <path d="M80.6 27.5 L84.2 13 L89 26.5 Z" style={solid('silver')} />
        <Figure
          u={u}
          cloth="suit-seers"
          skin="skin-2"
          face="calm"
          tilt={8}
          lean={-5}
          broad={1.06}
          garment={garb.pad(u, 'portrait-cloth-mid')}
          front={
            <>
              {hair.moustache('hair-brown')}
              {cel(u, 'nightcap', 'M55 27 C50 14 40 15 36 27 C35 31 36 35 38 38 C41 31 46 29 53 32 Z', 'suit-seers', { rim: true })}
              {wear.helm(u, 'silver', true)}
              <path d={star(38, 41.5, 4.4)} style={solid('gold', 1)} />
            </>
          }
        />
        <g style={fill('specular', 0.9)}>
          <path d={sparkle(76, 24, 2.6)} />
          <path d={sparkle(69, 15, 1.8)} />
        </g>
      </Scene>
    );
  },

  /** Star-map seller: a soft cap, holding a big chart of the constellations up behind the head (the card's discount ribbon lies across the chest). */
  'moonlit-21': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="seers">
        {cel(u, 'map', 'M31 15 L89 12 L90 47 L32 50 Z', 'card-body-daylight', { rim: true, depth: 2 })}
        <path d="M37 25 L45 17 L60 15 L76 16 L83 23 L82 36" style={stroke('suit-seers', 1, { strokeDasharray: '1.5 2.5' })} />
        <g style={fill('suit-seers')}>
          <path d={star(37, 25, 3.6)} />
          <path d={star(83, 23, 3.2)} />
          <circle cx="45" cy="17" r="1.5" />
          <circle cx="76" cy="16" r="1.5" />
          <circle cx="82" cy="36" r="1.5" />
          <circle cx="38" cy="37" r="1.5" />
        </g>
        {/* lifted so the grin sits well clear of the discount ribbon, which covers y 64 to 78 on the normal card */}
        <g transform="translate(0 -7)">
          <Figure u={u} cloth="suit-seers" skin="skin-1" face="grin" tilt={-4} lean={2} back={hair.cap(u, 'hair-auburn')} front={<>{hair.fringe(u, 'hair-auburn')}{wear.visor(u, 'moonlit-mid')}</>} />
        </g>
        <Raise u={u} side="left" x={34} y={44} cloth="suit-seers" skin="skin-1" />
        <Raise u={u} x={87} y={42} cloth="suit-seers" skin="skin-1" />
      </Scene>
    );
  },

  /** Fortune-mirror maker: a smith's bandana and apron, holding up a round mirror that shows a star. */
  'moonlit-24': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="seers">
        <Figure u={u} cloth="suit-seers" skin="skin-3" face="smirk" tilt={4} lean={-3} garment={garb.apron(u, 'hair-brown')} back={hair.bob(u, 'hair-brown')} front={wear.bandana(u, 'portrait-cloth-dark')} />
        <Raise u={u} x={82} cloth="suit-seers" skin="skin-3">
          <Haft d="M0 6 L0 -9" color="gold" />
          {cel(u, 'mirror', circle(0, -19, 8.5), 'gold', { depth: 2 })}
          <circle cx="0" cy="-19" r="5.8" style={solid('suit-seers-tint', DETAIL)} />
          <path d={sparkle(0.5, -18.5, 4)} style={fill('suit-seers')} />
          <path d="M-4.4 -21.2 Q-3.5 -23.8 -0.9 -24.6" style={stroke('specular', 1.2)} />
        </Raise>
      </Scene>
    );
  },

  /** Rain-telling child: twin buns under a paper umbrella, the first drops already falling. */
  'moonlit-25': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="seers">
        <path d="M101 42 l-2 5 M92 52 l-2 5 M28 46 l-2 5 M104 60 l-2 5" style={stroke('suit-seers', 1.6)} />
        <Haft d="M36 72 L58 15" color="hair-brown" width={2.2} />
        {cel(u, 'umbrella', 'M33 30 Q59 -8 85 30 Q78.5 25.5 72 30 Q65.5 25.5 59 30 Q52.5 25.5 46 30 Q39.5 25.5 33 30 Z', 'suit-seers', { rim: true })}
        <path d="M59 11 L46 30 M59 11 L59 30 M59 11 L72 30" style={stroke('ink', 1)} />
        <Figure u={u} cloth="suit-seers" skin="skin-2" face="grin" tilt={-6} lean={4} broad={0.86} garment={garb.scarf(u, 'daylight-glow')} back={hair.buns(u, 'hair-black')} front={hair.bowl(u, 'hair-black')} />
        <Raise u={u} side="left" x={36} y={68} cloth="suit-seers" skin="skin-2" />
      </Scene>
    );
  },

  /** Stargazer of the leaning tower: a bent pointed hat, spectacles and a brass sextant, the tower behind. */
  'moonlit-28': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="seers">
        <g transform="translate(66 12) rotate(7 34 90)">
          {cel(u, 'tower', 'M26 92 V34 H24 V28 H28 V31 H32 V28 H36 V31 H40 V28 H44 V34 H42 V92 Z', 'portrait-cloth-neutral', { rim: true })}
          <path d="M34 42 a2.5 2.5 0 0 1 2.5 2.5 V50 H31.5 V44.5 A2.5 2.5 0 0 1 34 42 Z" style={solid('lantern-glow', 1)} />
        </g>
        <Figure
          u={u}
          cloth="suit-seers"
          skin="skin-1"
          face="grin"
          tilt={7}
          lean={-4}
          garment={garb.stars()}
          back={hair.curls(u, 'hair-silver')}
          front={<>{wear.glasses()}{wear.pointed(u, 'moonlit-mid')}{<path d={star(60, 21, 3.4)} style={solid('gold', 0.8)} />}</>}
        />
        <Raise u={u} x={84} cloth="suit-seers" skin="skin-1">
          <path d="M-9 -7 L0 -23 L9 -7 A12 12 0 0 1 -9 -7 Z" style={solid('gold')} />
          <path d="M0 -23 L3 -5" style={stroke('ink', DETAIL)} />
          <path d="M-5 -6.5 A8 8 0 0 0 5 -6.5" style={stroke('ink', 1)} />
          <circle cx="0" cy="-23" r="2" style={solid('specular', 1)} />
        </Raise>
      </Scene>
    );
  },

  /** Hunter who listens to the wind: long hair blown sideways, a feathered band, a hand cupped to the ear. */
  'moonlit-34': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="seers">
        <path d="M76 22 q9 -5 13 1 q2 5 -3 5.5 M80 60 q8 -3 11 2 q1 4 -3 4" style={stroke('specular', 1.6)} />
        <Figure
          u={u}
          cloth="suit-seers"
          skin="skin-3"
          face="smile"
          tilt={-7}
          lean={4}
          garment={garb.strap('suit-hunters')}
          back={<>{cel(u, 'blown', 'M70 27 C80 22 88 26 90 37 C86.5 34.5 83 36.5 82 41 C86 42 88.5 46 89 52 C84 48.5 80 50 76 55 C79 47 77 39 72 34 Z', 'hair-brown', { depth: 2 })}{hair.cap(u, 'hair-brown')}</>}
          front={<>{hair.sweep(u, 'hair-brown')}{wear.band('suit-seers')}{wear.feather('suit-hunters', 50, 36, -18)}</>}
        />
        <Raise u={u} side="left" x={39} y={47} cloth="suit-seers" skin="skin-3" />
      </Scene>
    );
  },

  /** Full-moon prophet: a jewelled turban before the full moon, both palms raised to it. */
  'moonlit-39': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="seers">
        <Glow id={`${u}-glow`} x={60} y={36} r={40} color="lantern-glow" />
        {cel(u, 'moon', circle(60, 36, 27), 'lantern-glow', { depth: 3, outline: DETAIL })}
        <g style={fill('shade')}>
          <circle cx="42" cy="26" r="3" />
          <circle cx="80" cy="22" r="2.2" />
          <circle cx="82" cy="44" r="3.4" />
        </g>
        <Figure
          u={u}
          cloth="suit-seers"
          skin="skin-4"
          face="calm"
          tilt={0}
          lean={0}
          garment={<>{garb.open(u, 'skin-4')}{garb.beads('suit-seers-tint')}</>}
          back={hair.locks('hair-black')}
          front={<>{wear.turban(u, 'moonlit-mid')}{wear.crescent(57.5, 22)}{wear.earring('suit-seers')}</>}
        />
        <Raise u={u} side="left" x={35} y={60} cloth="suit-seers" skin="skin-4" open />
        <Raise u={u} x={85} y={60} cloth="suit-seers" skin="skin-4" open />
      </Scene>
    );
  },
};
