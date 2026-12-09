import type { Draw } from '../SuitPortrait.tsx';
import { Bottle, DETAIL, Figure, Glow, Haft, Hand, Raise, Scene, cel, circle, fill, garb, hair, solid, sparkle, star, stroke, wear, type Token } from './kit.tsx';

/** The braided crest of the Mercenaries silhouette (head coordinates, in `front`). */
const crest = (u: string, c: Token) => (
  <>
    {cel(u, 'crest', 'M54 37 C53 26 57 18 64 14 C68 20 68 30 66 37 C62 35 58 35 54 37 Z', c, { rim: true })}
    <path d="M57 30 L64 27 M56 24 L63 21" style={stroke('ink', DETAIL)} />
  </>
);
/** A scar through the left brow (head coordinates, in `front`). */
const scar = <path d="M51 37 L57.5 46" style={stroke('danger-on-card', 1.3, { strokeOpacity: 0.75 })} />;
/** A sword held at (0, 0), point up, `len` from hand to tip. */
const sword = (len = 36, blade: Token = 'silver') => (
  <>
    <path d={`M-2.8 -5 V${5 - len} L0 ${-len} L2.8 ${5 - len} V-5 Z`} style={solid(blade)} />
    <path d={`M0 -8 V${7 - len}`} style={stroke('specular', 0.9)} />
    <Haft d="M-7 -5 H7" color="gold" width={2.4} />
    <Haft d="M0 -4 V8" color="hair-brown" width={2.2} />
  </>
);

// Adventurers whose first Suit is Mercenaries: helms, shoulder pads, scars and whatever the job needs in the fist.
export const MERCENARIES: Record<string, Draw> = {
  /** Stall guard: a kettle hat, a handlebar moustache and a studded cudgel held ready. */
  'daylight-03': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="mercenaries">
        <Figure u={u} cloth="suit-mercenaries" skin="skin-2" face="calm" tilt={-4} lean={3} broad={1.08} garment={garb.pad(u, 'portrait-cloth-mid')} front={<>{hair.moustache('hair-brown', true)}{wear.helm(u, 'silver', true)}</>} />
        <Raise u={u} side="left" x={33} y={70} cloth="suit-mercenaries" skin="skin-2">
          <g transform="rotate(-6)">
            <Haft d="M0 9 V-10" color="hair-brown" width={3} />
            {cel(u, 'cudgel', 'M-3.2 -8 L-5.5 -26 Q0 -31 5.5 -26 L3.2 -8 Z', 'hair-brown', { depth: 1.5 })}
            <g style={solid('silver', 0.8)}>
              <circle cx="-2" cy="-24" r="1.4" />
              <circle cx="2.2" cy="-19" r="1.4" />
              <circle cx="-1.4" cy="-14" r="1.4" />
            </g>
          </g>
        </Raise>
      </Scene>
    );
  },

  /** Caravan leader: a sun-bleached turban, a black beard and the brass horn that calls the wagons in. */
  'daylight-06': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="mercenaries">
        <Figure u={u} cloth="suit-mercenaries" skin="skin-4" face="grin" tilt={5} lean={-3} garment={garb.scarf(u, 'daylight-glow')} back={hair.locks('hair-black')} front={<>{hair.beard(u, 'hair-black')}{wear.turban(u, 'daylight-awning-b')}</>} />
        <Raise u={u} side="left" x={33} y={68} cloth="suit-mercenaries" skin="skin-4">
          <g transform="scale(-1 1)">
            {cel(u, 'horn', 'M-2.6 5 C-3 -8 -3 -18 -8 -27 L6 -31 C5 -20 4 -8 3.4 5 Z', 'gold', { depth: 2 })}
            <path d="M-8.6 -26.6 L6.6 -31.2" style={stroke('ink', 3.2)} />
            <path d="M-4.4 -15 L4.6 -16.5 M-3 -7 L4 -7.6" style={stroke('ink', DETAIL)} />
            <path d="M-3 -38 l-3 -5 M3 -39 l0 -6 M9 -37 l3 -5" style={stroke('specular', 1.6)} />
          </g>
        </Raise>
      </Scene>
    );
  },

  /** Soldier with the antidote: a headband, a shoulder pad and a round bottle of green antidote held up. */
  'daylight-09': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="mercenaries">
        <Figure u={u} cloth="suit-mercenaries" skin="skin-1" face="smile" tilt={-5} lean={3} garment={garb.pad(u, 'portrait-cloth-mid')} back={hair.cap(u, 'hair-auburn')} front={<>{hair.sweep(u, 'hair-auburn')}{wear.band('portrait-cloth-mid')}</>} />
        <Raise u={u} side="left" x={35} cloth="suit-mercenaries" skin="skin-1">
          <Glow id={`${u}-glow`} x={0} y={-11} r={15} color="suit-alchemists-tint" />
          <Bottle u={u} y={-3} r={8} glass="bottle-glass" liquid="suit-alchemists" />
        </Raise>
        <path d={sparkle(47, 44, 2.2)} style={fill('specular')} />
      </Scene>
    );
  },

  /** Front-rank spearman: a plain helm, a tall spear and a round shield raised at the shoulder. */
  'daylight-12': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="mercenaries">
        <Figure u={u} cloth="suit-mercenaries" skin="skin-3" face="calm" tilt={3} lean={-2} broad={1.08} front={<>{hair.shaved()}{wear.helm(u, 'silver')}</>} />
        <Raise u={u} side="left" x={36} y={62} cloth="suit-mercenaries" skin="skin-3">
          <Haft d="M0 30 V-42" color="hair-brown" />
          <path d="M-4.2 -40 L0 -55 L4.2 -40 Z" style={solid('silver')} />
        </Raise>
        <Raise u={u} x={84} y={54} cloth="suit-mercenaries" skin="skin-3" />
        {cel(u, 'shield', circle(84, 52, 11.5), 'portrait-cloth-mid', { depth: 3 })}
        <circle cx="84" cy="52" r="8.2" style={stroke('gold', 1.6)} />
        <circle cx="84" cy="52" r="3.2" style={solid('silver', DETAIL)} />
      </Scene>
    );
  },

  /** Veteran captain: silver beard, an eye patch, a feathered beret and a sabre raised to give the order. */
  'daylight-15': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="mercenaries">
        <Figure
          u={u}
          cloth="suit-mercenaries"
          skin="skin-2"
          face="smirk"
          tilt={-4}
          lean={3}
          garment={<>{garb.lapels(u, 'portrait-cloth-dark')}{garb.pad(u, 'portrait-cloth-mid')}</>}
          back={hair.cap(u, 'hair-silver')}
          front={
            <>
              {hair.beard(u, 'hair-silver')}
              {hair.moustache('hair-silver', true)}
              <path d="M47 38 L73 42" style={stroke('ink', 1.2)} />
              <ellipse cx="55" cy="45" rx="4" ry="3.4" style={fill('ink')} />
              {wear.feather('suit-mercenaries-tint', 69, 29, 24)}
              {wear.beret(u, 'portrait-cloth-dark')}
            </>
          }
        />
        <Raise u={u} side="left" x={34} y={64} cloth="suit-mercenaries" skin="skin-2">
          <g transform="rotate(4)">{sword(38)}</g>
        </Raise>
      </Scene>
    );
  },

  /** Protection-money tough: crest, scar and gold chain, one palm out for the fee and the take in the other fist. */
  'daylight-17': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="mercenaries">
        <Figure u={u} cloth="suit-mercenaries" skin="skin-3" face="grin" tilt={6} lean={-4} broad={1.12} garment={<>{garb.open(u, 'skin-3')}{garb.beads('gold')}</>} front={<>{hair.shaved()}{crest(u, 'hair-black')}{scar}</>} />
        <Raise u={u} cloth="suit-mercenaries" skin="skin-3" open />
        <Raise u={u} side="left" x={35} y={64} cloth="suit-mercenaries" skin="skin-3">
          {cel(u, 'purse', 'M-7.5 4 C-12 -6 -8 -13 -3 -15 L-5 -20 H5 L3 -15 C8 -13 12 -6 7.5 4 Z', 'hair-brown', { depth: 2 })}
          <path d="M-3.6 -15 H3.6" style={stroke('gold', 1.6)} />
          <g style={solid('silver', 1)}>
            <circle cx="-3" cy="-26" r="3" />
            <circle cx="5" cy="-32" r="3" />
          </g>
        </Raise>
      </Scene>
    );
  },

  /** Warrior who trusts the stars: braids, a crescent on the helm and a lucky star charm dangling from the fist. */
  'daylight-20': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="mercenaries">
        <Figure u={u} cloth="suit-mercenaries" skin="skin-4" face="smile" tilt={-6} lean={4} garment={garb.beads('suit-seers-tint')} back={hair.braids(u, 'hair-black')} front={<>{wear.helm(u, 'silver')}{wear.crescent(57.5, 26)}</>} />
        <Raise u={u} side="left" x={37} y={44} cloth="suit-mercenaries" skin="skin-4">
          <Glow id={`${u}-glow`} x={0} y={14} r={12} color="lantern-glow" />
          <path d="M0 0 V9" style={stroke('ink', 1)} />
          <path d={star(0, 14, 6.4)} style={solid('gold', DETAIL)} />
          <path d={star(0, 14, 2.6)} style={fill('specular', 0.9)} />
        </Raise>
      </Scene>
    );
  },

  /** Sworn brothers: two sellswords shoulder to shoulder, fists together under their crossed blades. */
  'daylight-23': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="mercenaries">
        <g transform="translate(48 62) rotate(20)">{sword(52)}</g>
        <g transform="translate(72 62) rotate(-20)">{sword(52)}</g>
        <g transform="translate(-18 2)">
          <Figure u={`${u}a`} cloth="suit-mercenaries" skin="skin-2" face="grin" tilt={5} lean={-2} broad={0.8} front={<>{hair.shaved()}{crest(`${u}a`, 'hair-auburn')}</>} />
        </g>
        <g transform="translate(18 2)">
          <Figure u={`${u}b`} cloth="portrait-cloth-mid" skin="skin-4" face="smirk" tilt={-5} lean={2} broad={0.8} back={hair.cap(`${u}b`, 'hair-black')} front={<>{hair.spikes(`${u}b`, 'hair-black')}{wear.band('suit-mercenaries')}{scar}</>} />
        </g>
        <Hand id={`${u}-hl`} x={55} y={60} skin="skin-2" />
        <Hand id={`${u}-hr`} x={65} y={60} skin="skin-4" />
      </Scene>
    );
  },

  /** Messenger child: a beret too big, a satchel strap and a sealed letter waved overhead. */
  'daylight-25': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="mercenaries">
        <Figure u={u} cloth="suit-mercenaries" skin="skin-1" face="grin" tilt={7} lean={-4} broad={0.84} garment={garb.strap('hair-brown')} back={hair.cap(u, 'hair-auburn')} front={<>{hair.fringe(u, 'hair-auburn')}{wear.beret(u, 'portrait-cloth-mid')}</>} />
        <Raise u={u} side="left" x={34} y={55} cloth="suit-mercenaries" skin="skin-1">
          <g transform="rotate(12)">
            <rect x="-10" y="-21" width="20" height="14" rx="1.5" style={solid('card-box')} />
            <path d="M-10 -21 L0 -12.5 L10 -21" style={stroke('ink', DETAIL)} />
            <circle cx="0" cy="-12.5" r="2.6" style={solid('suit-mercenaries', 1)} />
          </g>
        </Raise>
        <path d="M33 27 q5 -4 11 -2 M48 33 q4 -1 6 2" style={stroke('specular', 1.6)} />
      </Scene>
    );
  },

  /** Medicine-wagon escort: hooded, vials of medicine strapped to the quarterstaff, the wagon wheel behind. */
  'daylight-28': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="mercenaries">
        <Haft d={circle(32, 58, 15)} color="hair-brown" width={3.4} />
        <path d="M32 43 V73 M17 58 H47 M21.4 47.4 L42.6 68.6 M42.6 47.4 L21.4 68.6" style={stroke('ink', 1.6)} />
        <circle cx="32" cy="58" r="3.2" style={solid('gold', DETAIL)} />
        <Figure u={u} cloth="suit-mercenaries" skin="skin-3" face="calm" tilt={4} lean={-3} garment={garb.strap('hair-brown')} back={wear.hoodBack(u, 'portrait-cloth-mid')} front={<>{hair.moustache('hair-black')}{wear.hoodFront(u, 'portrait-cloth-mid')}</>} />
        <Raise u={u} x={81} cloth="suit-mercenaries" skin="skin-3">
          <Haft d="M0 28 V-34" color="hair-brown" />
          {[-30, -20, -10].map((y) => (
            <g key={y} transform={`translate(6.6 ${y})`}>
              <rect x="-2.4" y="-6" width="4.8" height="8" rx="1.6" style={solid('suit-alchemists', 1)} />
              <rect x="-1.6" y="-8" width="3.2" height="2.4" style={solid('bottle-cork', 0.8)} />
            </g>
          ))}
          <path d="M-2.6 -32 H9 M-2.6 -22 H9 M-2.6 -12 H9" style={stroke('gold', 1.4)} />
        </Raise>
      </Scene>
    );
  },

  /** Kind wandering swordsman: a travelling hat, the sword left on the back, a flower held out instead. */
  'daylight-31': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="mercenaries">
        <Haft d="M74 72 L90 48" color="hair-brown" width={2.6} />
        <Haft d="M79.5 54 L90.5 61.5" color="gold" width={2.4} />
        <circle cx="91" cy="46.5" r="2.6" style={solid('gold', DETAIL)} />
        <Figure u={u} cloth="suit-mercenaries" skin="skin-2" face="smile" tilt={-6} lean={4} garment={garb.scarf(u, 'portrait-cloth-neutral')} back={hair.long(u, 'hair-black')} front={wear.disc(u, 'daylight-awning-b')} />
        <Raise u={u} side="left" x={35} y={64} cloth="suit-mercenaries" skin="skin-2">
          <path d="M0 4 V-13 M0 -5 q5 -1 6 -5" style={stroke('suit-hunters', 1.8)} />
          <g style={solid('charm', 1)}>
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx="0" cy="-4.6" r="3.2" transform={`translate(0 -17) rotate(${a})`} />
            ))}
          </g>
          <circle cx="0" cy="-17" r="2.4" style={solid('gold', 1)} />
        </Raise>
      </Scene>
    );
  },

  /** Spell-sword knight for hire: a plumed helm and gorget, the raised blade alight with enchantment. */
  'daylight-34': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="mercenaries">
        <Figure u={u} cloth="suit-mercenaries" skin="skin-1" face="calm" tilt={4} lean={-3} garment={garb.high(u, 'silver')} back={hair.bob(u, 'hair-silver')} front={<>{wear.plume(u, 'suit-enchanters')}{wear.helm(u, 'silver')}</>} />
        <Raise u={u} side="left" x={36} y={66} cloth="suit-mercenaries" skin="skin-1">
          <Glow id={`${u}-glow`} x={0} y={-20} r={17} color="suit-enchanters-tint" />
          <g transform="rotate(5)">{sword(36, 'suit-enchanters-tint')}</g>
        </Raise>
        <g style={fill('suit-enchanters')}>
          <path d={sparkle(47, 36, 2.6)} />
          <path d={sparkle(30, 44, 2)} />
          <path d={sparkle(45, 52, 1.6)} />
        </g>
      </Scene>
    );
  },

  /** General of three companies: a plumed helm, a great beard and a fur collar, under the three banners. */
  'daylight-38': (p) => {
    const u = p.uid;
    return (
      <Scene p={p} suit="mercenaries">
        <Haft d="M29 11 H91" color="hair-brown" width={2.4} />
        {(['hunters', 'mercenaries', 'smiths'] as const).map((s, i) => {
          const x = 31 + i * 20;
          return <g key={s}>{cel(u, `flag${i}`, `M${x} 12 H${x + 18} V48 L${x + 9} 41 L${x} 48 Z`, `suit-${s}`, { depth: 2, outline: DETAIL })}</g>;
        })}
        <Figure
          u={u}
          cloth="suit-mercenaries"
          skin="skin-3"
          face="smirk"
          tilt={-3}
          lean={2}
          broad={1.12}
          garment={<>{garb.ruff(u, 'hair-brown')}{garb.pad(u, 'portrait-cloth-mid')}</>}
          front={<>{hair.bigBeard(u, 'hair-auburn')}{hair.moustache('hair-auburn', true)}{scar}{wear.plume(u, 'gold')}{wear.helm(u, 'silver')}</>}
        />
        <Raise u={u} x={87} y={56} cloth="suit-mercenaries" skin="skin-3">
          <Haft d="M0 8 V-15" color="gold" width={2.6} />
          <circle cx="0" cy="-16" r="2.8" style={solid('gold', DETAIL)} />
        </Raise>
      </Scene>
    );
  },
};
