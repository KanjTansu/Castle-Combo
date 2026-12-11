import { inPosition, type Market, type Position } from '@night-bazaar/engine';
import type { Token } from '../cardText.ts';
import { SuitIcon } from './SuitIcon.tsx';
import { ResourcePip } from './ResourceBadge.tsx';

// Card text with inline icons. Decorative: the card carries its screen-reader wording separately (th.cardLines).

/** A 3x3 Guild glyph. An area lights the spots that count, its centre spot being the card itself; a Position lights the places where the card scores. */
function GridGlyph({ scope, position }: { scope?: 'row' | 'column' | 'cross'; position?: Position }) {
  const lit = (r: number, c: number) => (position ? inPosition(position, r, c) : (scope !== 'column' && r === 1) || (scope !== 'row' && c === 1));
  return (
    <svg className="ct-grid" viewBox="0 0 15 15" aria-hidden="true" focusable="false">
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) => (
          <rect
            key={`${r}${c}`}
            x={c * 5 + 0.5}
            y={r * 5 + 0.5}
            width="4"
            height="4"
            rx="0.8"
            style={{
              fill: lit(r, c) ? 'var(--card-text)' : 'var(--card-box-edge-moonlit)',
              stroke: !position && r === 1 && c === 1 ? 'var(--card-text)' : 'none',
              strokeWidth: 1,
            }}
          />
        )),
      )}
    </svg>
  );
}

/** A small crescent in the current text colour. */
export function MoonGlyph() {
  return (
    <svg className="ct-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M10.5 1.8A6.4 6.4 0 1 0 14.2 11 5.2 5.2 0 0 1 10.5 1.8Z" style={{ fill: 'currentColor' }} />
    </svg>
  );
}

/** A market stall token: a rounded tile in the market frame colour with a crescent (Moonlit) or a sun (Daylight). */
export function MarketGlyph({ market }: { market: Market }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <rect x="0.75" y="0.75" width="14.5" height="14.5" rx="3.5" style={{ fill: `var(--${market}-deep)`, stroke: 'var(--ink)', strokeWidth: 1 }} />
      {market === 'moonlit' ? (
        <path d="M9.6 3.4A4.8 4.8 0 1 0 12.4 10.3 3.9 3.9 0 0 1 9.6 3.4Z" style={{ fill: 'var(--moonlit-orb)' }} />
      ) : (
        <>
          <circle cx="8" cy="8" r="2.6" style={{ fill: 'var(--daylight-orb)' }} />
          <path d="M8 2.6V4M8 12V13.4M2.6 8H4M12 8H13.4M4.2 4.2L5.2 5.2M10.8 10.8L11.8 11.8M4.2 11.8L5.2 10.8M10.8 5.2L11.8 4.2" style={{ stroke: 'var(--daylight-orb)', strokeWidth: 1.2, strokeLinecap: 'round' }} />
        </>
      )}
    </svg>
  );
}

/** Distinct Suits: three small badges in three different Suit colours. */
export function KindsGlyph() {
  const hex = (cx: number, cy: number) => `M${cx} ${cy - 4}L${cx + 3.5} ${cy - 2}V${cy + 2}L${cx} ${cy + 4}L${cx - 3.5} ${cy + 2}V${cy - 2}Z`;
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      {(['seers', 'mercenaries', 'hunters'] as const).map((suit, i) => (
        <path key={suit} d={hex([4.2, 11.8, 8][i], [5, 5, 11][i])} style={{ fill: `var(--suit-${suit})`, stroke: 'var(--ink)', strokeWidth: 0.8, strokeLinejoin: 'round' }} />
      ))}
    </svg>
  );
}

/** A missing Suit: a blank Suit badge struck through with a red cross. */
export function MissingGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M8 1.5L13.6 4.7V11.3L8 14.5L2.4 11.3V4.7Z" style={{ fill: 'var(--card-box-edge-moonlit)', stroke: 'var(--ink)', strokeWidth: 1, strokeLinejoin: 'round' }} />
      <path d="M5.4 5.4L10.6 10.6M10.6 5.4L5.4 10.6" style={{ stroke: 'var(--danger-on-card)', strokeWidth: 2, strokeLinecap: 'round' }} />
    </svg>
  );
}

/** An adventurer card: a small upright card in the frame colour. */
export function CardGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <rect x="3.2" y="1" width="9.6" height="14" rx="1.8" style={{ fill: 'var(--frame, var(--moonlit-deep))', stroke: 'var(--ink)', strokeWidth: 1 }} />
      <rect x="5.2" y="3" width="5.6" height="5" rx="0.8" style={{ fill: 'var(--gold)' }} />
    </svg>
  );
}

/** A card with a discount: the gold ribbon of the card, with its minus. */
export function DiscountGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M1 4H15L12.6 8L15 12H1L3.4 8Z" style={{ fill: 'var(--gold)', stroke: 'var(--ink)', strokeWidth: 1, strokeLinejoin: 'round' }} />
      <path d="M5.6 8H10.4" style={{ stroke: 'var(--ink)', strokeWidth: 1.8, strokeLinecap: 'round' }} />
    </svg>
  );
}

/** A Bottled curse: a small stoppered bottle. */
export function BottleGlyph() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <rect x="6" y="0.8" width="4" height="3" rx="0.8" style={{ fill: 'var(--bottle-cork)', stroke: 'var(--ink)', strokeWidth: 0.9 }} />
      <path d="M6.4 3.8H9.6V6.2Q13.6 7.6 13.6 11Q13.6 15.2 8 15.2Q2.4 15.2 2.4 11Q2.4 7.6 6.4 6.2Z" style={{ fill: 'var(--bottle-glass)', stroke: 'var(--ink)', strokeWidth: 1, strokeLinejoin: 'round' }} />
      <path d="M3.3 11Q5.6 10 8 11Q10.4 12 12.7 11Q12.6 14.4 8 14.4Q3.4 14.4 3.3 11Z" style={{ fill: 'var(--charm)' }} />
    </svg>
  );
}

export function CardText({ tokens }: { tokens: Token[] }) {
  return (
    <span className="ct" aria-hidden="true">
      {tokens.map((t, i) => {
        switch (t.type) {
          case 'text':
            return <span key={i}>{t.text}</span>;
          case 'resource':
            return (
              <span key={i} className="ct-icon ct-pip">
                <ResourcePip kind={t.resource} />
              </span>
            );
          case 'suit':
            return (
              <span key={i} className="ct-icon ct-suit">
                <SuitIcon suit={t.suit} />
              </span>
            );
          case 'market':
            return (
              <span key={i} className="ct-icon">
                <MarketGlyph market={t.market} />
              </span>
            );
          case 'kinds':
            return (
              <span key={i} className="ct-icon">
                <KindsGlyph />
              </span>
            );
          case 'missing':
            return (
              <span key={i} className="ct-icon">
                <MissingGlyph />
              </span>
            );
          case 'card':
            return (
              <span key={i} className="ct-icon">
                <CardGlyph />
              </span>
            );
          case 'discount':
            return (
              <span key={i} className="ct-icon">
                <DiscountGlyph />
              </span>
            );
          case 'bottle':
            return (
              <span key={i} className="ct-icon">
                <BottleGlyph />
              </span>
            );
          case 'grid':
            return <GridGlyph key={i} scope={t.scope} />;
          case 'position':
            return <GridGlyph key={i} position={t.position} />;
          case 'moon':
            return <MoonGlyph key={i} />;
        }
      })}
    </span>
  );
}
