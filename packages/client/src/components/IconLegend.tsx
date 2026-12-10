import { useId, useRef } from 'react';
import { SUITS } from '@night-bazaar/engine';
import type { Token } from '../cardText.ts';
import { th } from '../th.ts';
import { CardText } from './CardText.tsx';

// Every icon a card can show, with its meaning. The icons are decorative; the words beside them are the content.
const ENTRIES: [Token, string][] = [
  [{ type: 'resource', resource: 'silver' }, th.legend.silver],
  [{ type: 'resource', resource: 'charm' }, th.legend.charm],
  ...SUITS.map((suit): [Token, string] => [{ type: 'suit', suit }, th.suits[suit]]),
  [{ type: 'kinds' }, th.legend.kinds],
  [{ type: 'missing' }, th.legend.missing],
  [{ type: 'card' }, th.legend.card],
  [{ type: 'discount' }, th.legend.discount],
  [{ type: 'market', market: 'moonlit' }, th.legend.moonlit],
  [{ type: 'market', market: 'daylight' }, th.legend.daylight],
  [{ type: 'bottle' }, th.legend.bottle],
  [{ type: 'grid', scope: 'row' }, th.legend.row],
  [{ type: 'grid', scope: 'column' }, th.legend.column],
  [{ type: 'grid', scope: 'cross' }, th.legend.cross],
  [{ type: 'position', position: 'corner' }, th.legend.position],
  [{ type: 'moon' }, th.legend.moon],
];

/** A "?" button that opens the icon legend in a modal dialog. */
export function IconLegend() {
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  return (
    <>
      <button type="button" className="chip-btn" aria-label={th.table.legend} title={th.table.legend} onClick={() => dialog.current?.showModal()}>
        ?
      </button>
      <dialog
        ref={dialog}
        className="opp-dialog"
        aria-labelledby={headingId}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="opp-dialog-body">
          <div className="opp-dialog-head">
            <h2 id={headingId}>{th.table.legend}</h2>
            <button type="button" className="opp-close" onClick={() => dialog.current?.close()}>
              {th.table.close}
            </button>
          </div>
          <ul className="legend">
            {ENTRIES.map(([token, meaning]) => (
              <li key={meaning}>
                <CardText tokens={[token]} />
                {meaning}
              </li>
            ))}
          </ul>
          <p>{th.table.openingSeatWhy}</p>
        </div>
      </dialog>
    </>
  );
}
