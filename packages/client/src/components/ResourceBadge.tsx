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

/** The Silver coin or Charm knot drawing alone, decorative. Sized by CSS. */
export function ResourcePip({ kind }: { kind: 'silver' | 'charm' }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      {kind === 'silver' ? (
        <>
          <circle cx="8" cy="8" r="7" style={{ fill: 'var(--coin)', stroke: 'var(--coin-edge)', strokeWidth: 1.5 }} />
          <circle cx="8" cy="8" r="3.6" style={{ fill: 'none', stroke: 'var(--coin-edge)', strokeWidth: 1.2 }} />
          <path d="M4.6 5.4A4.4 4.4 0 0 1 7 3.7" style={{ fill: 'none', stroke: 'var(--coin-shine)', strokeWidth: 1.2, strokeLinecap: 'round' }} />
        </>
      ) : (
        <>
          {/* a lucky knot: a pentagon shield talisman (point down) with a centre bead and two tassels, lined in --charm-edge so it reads on a light card and the dark Table */}
          <path d="M4.94 2.29L11.06 2.29L12.95 8.11L8 11.7L3.05 8.11Z" style={{ fill: 'var(--charm)', stroke: 'var(--charm-edge)', strokeWidth: 1.5, strokeLinejoin: 'round' }} />
          <circle cx="8" cy="6.5" r="1.8" style={{ fill: 'var(--charm-edge)' }} />
          <path d="M7 11.9L6 15M9 11.9L10 15" style={{ fill: 'none', stroke: 'var(--charm-edge)', strokeWidth: 1.6, strokeLinecap: 'round' }} />
        </>
      )}
    </svg>
  );
}
