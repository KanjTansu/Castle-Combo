import type { CSSProperties } from 'react';
import type { Suit } from '@night-bazaar/engine';

// Original Night Bazaar Suit badges, built to docs/art-direction.md ("Badge rule").
// viewBox 24x24: a pointy-top hexagon in the Suit fill with a thin --ink edge, and one white glyph
// at about 60% of the badge (roughly x and y 5-19). Glyphs use 2-unit round-capped strokes or small fills.
// No text in the SVG; colours only via var(--token).

/** One drawn part: a closed fill (also stroked 1 unit so corners round off) or a round-capped line of width `w`. */
type Part = { kind: 'fill'; d: string } | { kind: 'line'; d: string; w?: number };

const circle = (cx: number, cy: number, r: number): string =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

const HEXAGON = 'M12 0.5L22.2 6.25V17.75L12 23.5L1.8 17.75V6.25Z';

const GLYPHS: Record<Suit, Part[]> = {
  // Open eye: almond outline with a four-point star pupil.
  seers: [
    { kind: 'line', d: 'M4.5 12Q12 5.5 19.5 12Q12 18.5 4.5 12Z' },
    { kind: 'fill', d: 'M12 9.4L12.8 11.2L14.6 12L12.8 12.8L12 14.6L11.2 12.8L9.4 12L11.2 11.2Z' },
  ],
  // Round flask: a straight neck flaring into a wide belly, with one bubble inside.
  alchemists: [
    { kind: 'line', d: 'M10.2 5.5H13.8M10.8 5.5V9.6L6.6 16Q5.6 18.5 8.4 18.5H15.6Q18.4 18.5 17.4 16L13.2 9.6V5.5' },
    { kind: 'fill', d: circle(12.6, 14.6, 1.3) },
  ],
  // Four-point sparkle with a small dot at upper right.
  enchanters: [
    { kind: 'fill', d: 'M10.5 5.5Q11.7 10.8 17.5 12Q11.7 13.2 10.5 18.5Q9.3 13.2 3.5 12Q9.3 10.8 10.5 5.5Z' },
    { kind: 'fill', d: circle(18, 6.4, 1.4) },
  ],
  // Upward arrow: open head, shaft, and a split fletching of two feathers.
  hunters: [
    { kind: 'line', d: 'M12 5.5V18.5' },
    { kind: 'line', d: 'M8 9.5L12 5.5L16 9.5' },
    { kind: 'line', d: 'M12 14.8L8.8 18.5M12 14.8L15.2 18.5' },
  ],
  // Two crossed blades with short cross guards near the hilts.
  mercenaries: [
    { kind: 'line', d: 'M6 5.5L18 17.5' },
    { kind: 'line', d: 'M18 5.5L6 17.5' },
    { kind: 'line', d: 'M13.6 17.6L17.6 13.6' },
    { kind: 'line', d: 'M10.4 17.6L6.4 13.6' },
    { kind: 'line', d: 'M17.6 17.6L19 19M6.4 17.6L5 19', w: 2.4 },
  ],
  // Hammer head over a handle, above the flat top of an anvil on a waist and base.
  smiths: [
    { kind: 'fill', d: 'M7 4.8H16Q17 4.8 17 5.8V8.4Q17 9.4 16 9.4H7Q6 9.4 6 8.4V5.8Q6 4.8 7 4.8Z' },
    { kind: 'line', d: 'M11.5 9.6V12' },
    { kind: 'fill', d: 'M5 12H19Q18.6 14.8 15.4 15.2H8.6Q5.4 14.8 5 12Z' },
    { kind: 'line', d: 'M12 15.4V18.8M8.6 18.8H15.4' },
  ],
};

export function SuitIcon({ suit, title }: { suit: Suit; title?: string }) {
  const glyph = 'var(--suit-glyph)';
  const round: CSSProperties = { strokeLinecap: 'round', strokeLinejoin: 'round' };

  return (
    <svg
      viewBox="0 0 24 24"
      width="100%"
      height="100%"
      {...(title ? { role: 'img' } : { 'aria-hidden': true })}
    >
      {title ? <title>{title}</title> : null}
      <path d={HEXAGON} style={{ fill: `var(--suit-${suit})`, stroke: 'var(--ink)', strokeWidth: 1, ...round }} />
      {GLYPHS[suit].map((p, i) =>
        p.kind === 'fill' ? (
          <path key={i} d={p.d} style={{ fill: glyph, stroke: glyph, strokeWidth: 1, ...round }} />
        ) : (
          <path key={i} d={p.d} style={{ fill: 'none', stroke: glyph, strokeWidth: p.w ?? 2, ...round }} />
        ),
      )}
    </svg>
  );
}
