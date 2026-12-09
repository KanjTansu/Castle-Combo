// The pips live in this file so cards and badges draw the same Silver coin and Charm knot.
import { th } from '../th.ts';

interface Props {
  kind: 'silver' | 'charm';
  amount: number;
  /** accessible name prefix: th.table.silver or th.table.charms */
  label: string;
}

// A small pip (Silver coin or Charm knot) and the amount.
export function ResourceBadge({ kind, amount, label }: Props) {
  const text = String(amount);
  return (
    <span className={`resource resource-${kind}`} role="img" aria-label={`${label} ${text}`} title={label}>
      <ResourcePip kind={kind} />
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

// A Seat's projected final score: its score if the game ended now.
export function ProjectedScore({ points }: { points: number }) {
  const text = th.final.points(points);
  return (
    <span className="resource projected" role="img" aria-label={`${th.table.projected} ${text}`} title={th.table.projected}>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

/** The Silver coin or Charm knot drawing alone, decorative. Sized by CSS (16px by default). */
export function ResourcePip({ kind }: { kind: 'silver' | 'charm' }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      {kind === 'silver' ? (
        <>
          <circle cx="8" cy="8" r="7" style={{ fill: 'var(--silver)', stroke: 'var(--silver-edge)', strokeWidth: 1.5 }} />
          <circle cx="8" cy="8" r="3.6" style={{ fill: 'none', stroke: 'var(--silver-edge)', strokeWidth: 1.2 }} />
        </>
      ) : (
        <>
          {/* a lucky knot: a round talisman with a diamond loop and two tassels */}
          <path d="M8 1.5 L13 6.5 L8 11.5 L3 6.5 Z" style={{ fill: 'var(--charm)', stroke: 'var(--ink)', strokeWidth: 1.5, strokeLinejoin: 'round' }} />
          <circle cx="8" cy="6.5" r="1.8" style={{ fill: 'var(--ink)' }} />
          <path d="M6.5 12 L5.5 15 M9.5 12 L10.5 15" style={{ fill: 'none', stroke: 'var(--charm)', strokeWidth: 1.6, strokeLinecap: 'round' }} />
        </>
      )}
    </svg>
  );
}
