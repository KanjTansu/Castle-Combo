import { DETAIL, fill, solid, sparkle, stroke } from './SuitPortrait.tsx';

// The night market behind the top of the Home card, drawn to docs/art-direction.md: a two-market
// awning along the top edge, a sagging lantern string, the Moon and sparkles on a fading sky.
const W = 360;
const SCALLOPS = 12;
const S = W / SCALLOPS;
/** Wire sag: y of the lantern string at x (the quadratic M0 30 Q180 76 360 30). */
const wireY = (x: number) => 30 + 92 * (x / W) * (1 - x / W);
const LANTERNS = [24, 68, 112, 156, 204, 248, 336]; // the Moon hangs in the gap;
const STARS: [number, number, number][] = [[40, 84, 3], [96, 104, 2], [150, 92, 2.5], [228, 108, 2], [262, 70, 3], [340, 100, 2.5], [18, 122, 2], [318, 132, 2]];

export function HomeBackdrop() {
  const scallop = `a${S / 2} 7 0 0 1 ${-S} 0 `;
  return (
    <svg className="home-backdrop" viewBox={`0 0 ${W} 150`} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMin slice">
      <linearGradient id="home-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style={{ stopColor: 'var(--moonlit-sky-low)' }} />
        <stop offset="1" style={{ stopColor: 'var(--moonlit-sky-low)', stopOpacity: 0 }} />
      </linearGradient>
      <rect width={W} height="150" fill="url(#home-sky)" />
      {STARS.map(([x, y, r]) => (
        <path key={`${x}-${y}`} d={sparkle(x, y, r)} style={fill('moonlit-orb', 0.8)} />
      ))}
      <circle cx="294" cy="64" r="24" style={fill('moonlit-glow', 0.25)} />
      <circle cx="294" cy="64" r="14" style={solid('moonlit-orb')} />
      <circle cx="300" cy="60" r="11" style={fill('moonlit-sky-low')} />
      <path d={`M0 30 Q${W / 2} 76 ${W} 30`} style={stroke('lantern-wire', 1.5)} />
      {LANTERNS.map((x, i) => {
        const y = wireY(x);
        return (
          <g key={x}>
            <circle cx={x} cy={y + 9} r="11" style={fill('lantern-glow', 0.35)} />
            <path d={`M${x} ${y} V${y + 3}`} style={stroke('lantern-wire', 1.5)} />
            <rect x={x - 5} y={y + 3} width="10" height="13" rx="4" style={solid(i % 2 ? 'lantern-daylight' : 'lantern-moonlit', DETAIL)} />
            <rect x={x - 2.5} y={y + 6} width="2" height="6" rx="1" style={fill('specular', 0.8)} />
          </g>
        );
      })}
      <path d={`M0 0 H${W} V14 ${scallop.repeat(SCALLOPS)}Z`} style={fill('moonlit-mid')} />
      {Array.from({ length: SCALLOPS / 2 }, (_, i) => (
        <path key={i} d={`M${2 * i * S} 0 h${S} V14 ${scallop}Z`} style={fill('daylight-awning-b')} />
      ))}
      <path d={`M0 14 ${`a${S / 2} 7 0 0 0 ${S} 0 `.repeat(SCALLOPS)}`} style={stroke('ink', DETAIL)} />
    </svg>
  );
}
