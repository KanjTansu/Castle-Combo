import { useEffect, useRef } from 'react';
import { AdventurerCard } from '../components/AdventurerCard.tsx';
import { adventurerById } from '../catalog.ts';
import { th } from '../th.ts';
import { previewCatalog, type SeatResult } from './mockGame.ts';

interface Props {
  names: string[];
  results: SeatResult[];
  onPlayAgain: () => void;
  onHome: () => void;
}

// Mock final scores: ranking of all Seats (winner in gold) and a per-adventurer breakdown for each.
export function FinalScores({ names, results, onPlayAgain, onHome }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const ranked = [...results].sort((a, b) => b.total - a.total || a.seat - b.seat);
  const best = ranked[0]?.total;
  return (
    <main className="mock-screen mock-scores">
      <p className="mock-banner" role="note">
        {th.mock.banner}
      </p>
      <h1 ref={heading} tabIndex={-1}>
        {th.mock.scoresTitle}
      </h1>
      <ol className="mock-ranking" aria-label={th.mock.ranking}>
        {ranked.map((r) => {
          const index = ranked.findIndex((x) => x.total === r.total);
          return (
            <li key={r.seat} className={`mock-rank${r.total === best ? ' winner' : ''}`}>
              <span className="mock-rank-no">{th.mock.rank(index + 1)}</span>
              <span className="mock-rank-name">{names[r.seat]}</span>
              {r.total === best && <span className="mock-winner">{th.mock.winner}</span>}
              <span className="mock-rank-total">{th.card.points(r.total)}</span>
            </li>
          );
        })}
      </ol>
      {ranked.map((r) => (
        <section key={r.seat} className={`mock-breakdown${r.total === best ? ' winner' : ''}`} aria-label={th.mock.breakdown(names[r.seat])}>
          <h2>
            {names[r.seat]} · {th.mock.total} {th.card.points(r.total)}
          </h2>
          <ul className="mock-cards">
            {r.cards.map((c, i) => {
              const def = adventurerById[c.adventurerId];
              return (
                <li key={i} className="mock-card-row">
                  <AdventurerCard name={th.adventurers[c.adventurerId]} market={def.market} cost={def.cost} suits={previewCatalog.suitsOf(c.adventurerId)} info={previewCatalog.infoOf(c.adventurerId)} size="mini" />
                  <span className="mock-card-name">{th.adventurers[c.adventurerId]}</span>
                  <span className="mock-card-points">{th.card.points(c.points)}</span>
                </li>
              );
            })}
            <li className="mock-card-row mock-charm-row">
              <span className="mock-card-name">{th.mock.charmPoints}</span>
              <span className="mock-card-points">{th.card.points(r.charmPoints)}</span>
            </li>
          </ul>
        </section>
      ))}
      <div className="mock-actions">
        <button type="button" className="mock-primary" onClick={onPlayAgain}>
          {th.mock.playAgain}
        </button>
        <button type="button" onClick={onHome}>
          {th.mock.backHome}
        </button>
      </div>
    </main>
  );
}
