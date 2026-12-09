import { useEffect, useId, useRef, useState } from 'react';
import type { Placement } from '@night-bazaar/engine';
import type { CardInfo } from '../cardInfo.ts';
import type { Suit } from '../suits.ts';
import { th } from '../th.ts';
import { CardZoomProvider } from './CardZoom.tsx';
import { GuildView } from './GuildView.tsx';
import { ResourceBadge } from './ResourceBadge.tsx';

interface Props {
  name: string;
  active: boolean;
  placements: Placement[];
  /** shortcut: Silver and Charms per Seat come from the view once ticket 02 lands */
  silver?: number;
  charms?: number;
  suitsOf?: (adventurerId: string) => Suit[] | undefined;
  infoOf?: (adventurerId: string) => CardInfo | undefined;
}

// One opponent: name, resources and a mini Guild. Activating it opens the Guild at normal size in a modal dialog.
export function OpponentPanel({ name, active, placements, silver, charms, suitsOf, infoOf }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const headingId = useId();
  // the dialog content mounts after showModal, so move focus to the close button once it exists
  useEffect(() => {
    if (open) closeButton.current?.focus();
  }, [open]);
  const badges = (
    <span className="opp-badges">
      <ResourceBadge kind="silver" amount={silver} label={th.table.silver} />
      <ResourceBadge kind="charm" amount={charms} label={th.table.charms} />
    </span>
  );

  return (
    <div className={`opp${active ? ' active' : ''}`}>
      <button
        ref={opener}
        type="button"
        className="opp-open"
        aria-label={th.table.enlarge(name)}
        onClick={() => {
          setOpen(true);
          // the dialog mounts its content this render; showModal needs the element, which already exists
          dialog.current?.showModal();
        }}
      >
        <span className="opp-head">
          <strong className="opp-name">{name}</strong>
          {badges}
        </span>
        <GuildView placements={placements} size="mini" suitsOf={suitsOf} infoOf={infoOf} />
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
              {badges}
              <button ref={closeButton} type="button" className="opp-close" onClick={() => dialog.current?.close()}>
                {th.table.close}
              </button>
            </div>
            {/* its own provider: the enlarged card must be drawn inside the modal dialog to be painted above it */}
            <CardZoomProvider>
              <GuildView placements={placements} size="normal" suitsOf={suitsOf} infoOf={infoOf} />
            </CardZoomProvider>
          </div>
        )}
      </dialog>
    </div>
  );
}
