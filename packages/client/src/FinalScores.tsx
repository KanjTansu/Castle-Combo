import { useEffect, useRef, type ReactNode } from 'react';
import { finalScores, type AdventurerDef, type SeatState } from '@night-bazaar/engine';
import { indexById } from './catalog.ts';
import { AdventurerCard, nameOf } from './components/AdventurerCard.tsx';
import { CardZoomProvider } from './components/CardZoom.tsx';
import { th } from './th.ts';

interface Props {
  /** Seat names in game Seat order */
  names: string[];
  you: number;
  seats: Pick<SeatState, 'guild' | 'silver' | 'charms'>[];
  adventurers: AdventurerDef[];
  /** shown above the title (the dev ?mock flow's sample-data note) */
  banner?: ReactNode;
  onPlayAgain?: () => void;
  /** shown with the actions (a player waiting for the Host's Rematch) */
  note?: string;
  onHome?: () => void;
}

// The end of the game: the winner line, the ranking (ties share a rank; Silver left breaks them),
// and each Seat's points per adventurer, Treasury Silver, Charms and Silver left. Scores come from the engine's finalScores.
export function FinalScores({ names, you, seats, adventurers, banner, onPlayAgain, note, onHome }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const defs = indexById(adventurers);
  const scores = finalScores({ adventurers, seats: seats.map((s) => ({ guild: s.guild, silver: s.silver, charms: s.charms })) });
  const better = (a: (typeof scores)[number], b: (typeof scores)[number]) => b.total > a.total || (b.total === a.total && b.silver > a.silver);
  const ranked = [...scores].sort((a, b) => b.total - a.total || b.silver - a.silver || a.seat - b.seat);
  const rankOf = (s: (typeof scores)[number]) => 1 + scores.filter((o) => better(s, o)).length;
  const nameOfSeat = (seat: number) => `${names[seat]}${seat === you ? ` (${th.table.you})` : ''}`;

  return (
    <main className="final">
      <CardZoomProvider>
        {banner}
        <h1 ref={heading} tabIndex={-1}>
          {th.final.title}
        </h1>
        <p className="final-winner">{th.final.winner(scores.filter((s) => s.winner).map((s) => names[s.seat]))}</p>
        <ol className="final-ranking" aria-label={th.final.ranking}>
          {ranked.map((s) => (
            <li key={s.seat} className={`final-rank${s.winner ? ' winner' : ''}`}>
              <span className="final-rank-no">{th.final.rank(rankOf(s))}</span>
              <span className="final-rank-name">{nameOfSeat(s.seat)}</span>
              {s.winner && <span className="final-winner-badge">{th.final.winnerBadge}</span>}
              <span className="final-rank-total">{th.final.points(s.total)}</span>
            </li>
          ))}
        </ol>
        {ranked.map((s) => (
          <section key={s.seat} className={`final-breakdown${s.winner ? ' winner' : ''}`} aria-label={th.final.breakdown(names[s.seat])}>
            <h2>
              {nameOfSeat(s.seat)} · {th.final.total} {th.final.points(s.total)}
            </h2>
            <ul className="final-cards">
              {s.adventurers.map((a, i) => {
                const placement = seats[s.seat].guild[i];
                const def = defs[a.adventurerId];
                return (
                  <li key={i} className="final-card-row">
                    <AdventurerCard def={def} bottled={placement.bottled} size="mini" />
                    <span className="final-card-name">
                      {placement.bottled ? th.table.bottledCurse : nameOf(def)}
                      {a.treasurySilver !== undefined && <span className="final-treasury"> {th.final.treasury(a.treasurySilver)}</span>}
                    </span>
                    <span className="final-card-points">{th.final.points(a.points)}</span>
                  </li>
                );
              })}
              <li className="final-card-row final-extra">
                <span className="final-card-name">{th.final.charms(s.charms)}</span>
              </li>
              <li className="final-card-row final-extra">
                <span className="final-card-name">{th.final.silverLeft(s.silver)}</span>
              </li>
            </ul>
          </section>
        ))}
      </CardZoomProvider>
      {(onPlayAgain || onHome || note) && (
        <div className="final-actions">
          {note && <p className="final-note">{note}</p>}
          {onPlayAgain && (
            <button type="button" className="primary" onClick={onPlayAgain}>
              {th.final.playAgain}
            </button>
          )}
          {onHome && (
            <button type="button" onClick={onHome}>
              {th.final.backHome}
            </button>
          )}
        </div>
      )}
    </main>
  );
}
