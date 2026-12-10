import { useEffect, useId, useRef, useState } from 'react';
import type { AdventurerDef, Placement } from '@night-bazaar/engine';
import { th } from '../th.ts';
import { CardZoomProvider } from './CardZoom.tsx';
import { GuildView } from './GuildView.tsx';
import { ProjectedScore, ResourceBadge } from './ResourceBadge.tsx';

interface Props {
  name: string;
  /** the Seat is under Takeover */
  takeover?: boolean;
  /** set when this Seat is your neighbor: the Seat before you, after you, or both (2 Seats) */
  neighbor?: 'before' | 'after' | 'both';
  /** the opening Seat */
  opening: boolean;
  active: boolean;
  placements: Placement[];
  silver: number;
  charms: number;
  /** projected final score */
  projected: number;
  defs: Record<string, AdventurerDef>;
}

// One opponent: name, resources and a mini Guild (placed cards only, in a fixed 3x3 frame). Activating it opens the Guild at normal size in a modal dialog.
export function OpponentPanel({ name, takeover, neighbor, opening, active, placements, silver, charms, projected, defs }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const headingId = useId();
  // the dialog content mounts after showModal, so move focus to the close button once it exists
  useEffect(() => {
    if (open) closeButton.current?.focus();
  }, [open]);
  const mark = takeover && <span className="takeover-mark">{th.table.takeover}</span>;
  const openingMark = (text: string) => opening && <span className="neighbor-mark" title={th.table.openingSeatWhy}>{text}</span>;
  const badges = (
    <span className="opp-badges">
      <ResourceBadge kind="silver" amount={silver} label={th.table.silver} />
      <ResourceBadge kind="charm" amount={charms} label={th.table.charms} />
      <ProjectedScore points={projected} />
    </span>
  );

  return (
    <div className={`opp${active ? ' active' : ''}`}>
      <button
        ref={opener}
        type="button"
        className="opp-open"
        aria-label={th.table.enlarge(name) + (neighbor ? ` (${th.table.neighborMark[neighbor]})` : '') + (opening ? ` (${th.table.openingSeat})` : '')}
        onClick={() => {
          setOpen(true);
          // the dialog mounts its content this render; showModal needs the element, which already exists
          dialog.current?.showModal();
        }}
      >
        <span className="opp-head">
          <strong className="opp-name">{name}</strong>
          {badges}
          {neighbor && <span className="neighbor-mark">{th.table.neighborMark[neighbor]}</span>}
          {openingMark(th.table.openingSeatShort)}
          {mark}
        </span>
        <GuildView placements={placements} defs={defs} size="mini" layout="frame" />
      </button>
      <dialog
        ref={dialog}
        className="opp-dialog"
        aria-labelledby={headingId}
        onClose={() => {
          setOpen(false);
          opener.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        {open && (
          <div className="opp-dialog-body">
            <div className="opp-dialog-head">
              <h2 id={headingId}>
                {th.table.guild} {name}
              </h2>
              {openingMark(th.table.openingSeat)}
              {mark}
              {badges}
              <button ref={closeButton} type="button" className="opp-close" onClick={() => dialog.current?.close()}>
                {th.table.close}
              </button>
            </div>
            {/* its own provider: the enlarged card must be drawn inside the modal dialog to be painted above it */}
            <CardZoomProvider>
              <GuildView placements={placements} defs={defs} size="normal" layout="frame" />
            </CardZoomProvider>
          </div>
        )}
      </dialog>
    </div>
  );
}
