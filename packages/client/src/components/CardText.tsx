import { plainText, type Token } from '../cardText.ts';
import { SuitIcon } from './SuitIcon.tsx';
import { ResourcePip } from './ResourceBadge.tsx';

// Card text with inline icons. The icons are decorative; the wrapper's accessible text is the plain Thai sentence.

/** A 3x3 Guild glyph: the highlighted spots are the ones that count. The centre spot is the card itself. */
function GridGlyph({ scope }: { scope: 'row' | 'column' | 'cross' }) {
  const lit = (r: number, c: number) => (scope !== 'column' && r === 1) || (scope !== 'row' && c === 1);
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
              stroke: r === 1 && c === 1 ? 'var(--card-text)' : 'none',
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

export function CardText({ tokens }: { tokens: Token[] }) {
  return (
    <span className="ct">
      <span className="ct-visual" aria-hidden="true">
        {tokens.map((t, i) => {
          switch (t.type) {
            case 'text':
              return <span key={i}>{t.text}</span>;
            case 'resource':
              return (
                <span key={i} className="ct-icon">
                  <ResourcePip kind={t.resource} />
                </span>
              );
            case 'suit':
              return (
                <span key={i} className="ct-icon">
                  <SuitIcon suit={t.suit} />
                </span>
              );
            case 'grid':
              return <GridGlyph key={i} scope={t.scope} />;
            case 'moon':
              return <MoonGlyph key={i} />;
          }
        })}
      </span>
      <span className="sr-only">{plainText(tokens)}</span>
    </span>
  );
}
