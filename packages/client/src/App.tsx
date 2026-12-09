import { useEffect, useRef, useState } from 'react';
import { Client, CloseCode, type Room } from '@colyseus/sdk';
import { ADVENTURERS, finalScores, hireCost, legalSpots, otherMarket, turnsUntilMoonfall, type Action, type Market, type PlaceAction } from '@night-bazaar/engine';
import type { TableView } from '../../server/src/view.ts';
import { th } from './th.ts';
import { WaitingRoom } from './WaitingRoom.tsx';

const client = new Client(import.meta.env.DEV ? 'http://localhost:2567' : window.location.origin);
const byId = Object.fromEntries(ADVENTURERS.map((a) => [a.id, a]));

// Maps the server's join refusal to a Thai message: our own onJoin errors, or Colyseus's missing/locked room errors.
function joinErrorText(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message : '';
  if (message.includes('table-started')) return th.joinError.started;
  if (message.includes('table-full') || message.includes('is locked')) return th.joinError.full;
  if (message.includes('not found') || message.includes('disposed')) return th.joinError.missing;
  return fallback;
}

export function App() {
  const [room, setRoom] = useState<Room | null>(null);
  const [view, setView] = useState<TableView | null>(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function enter(open: () => Promise<Room>, failure: string) {
    if (busy) return;
    setBusy(true);
    try {
      const joined = await open();
      joined.onMessage('state', (v: TableView) => {
        setView(v);
        setNotice('');
      });
      joined.onMessage('rejected', () => setNotice(th.table.rejected));
      joined.onLeave((code) => {
        setRoom(null);
        setView(null);
        setNotice(code === CloseCode.CONSENTED ? '' : th.home.disconnected);
      });
      joined.send('sync');
      setRoom(joined);
    } catch (error) {
      setNotice(joinErrorText(error, failure));
    } finally {
      setBusy(false);
    }
  }

  if (!room || !view)
    return (
      <Home
        notice={notice}
        busy={busy}
        onCreate={(name) => enter(() => client.create('table', { name }), th.home.connectFailed)}
        onJoin={(code, name) => enter(() => client.joinById(code, { name }), th.home.joinFailed)}
      />
    );
  if (!view.game) return <WaitingRoom view={view} room={room} notice={notice} />;
  if (view.game.phase === 'ended') return <FinalScores view={view} />;
  return <Table view={view} notice={notice} onAction={(action) => room.send('action', action)} />;
}

function Home(props: { notice: string; busy: boolean; onCreate: (name: string) => void; onJoin: (code: string, name: string) => void }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const trimmed = name.trim();

  return (
    <main className="home">
      <h1>{th.title}</h1>
      <label>
        {th.home.nameLabel}
        <input value={name} maxLength={20} onChange={(e) => setName(e.target.value)} />
      </label>
      <button disabled={props.busy} onClick={() => (trimmed ? props.onCreate(trimmed) : setError(th.home.nameRequired))}>{th.home.createTable}</button>
      <label>
        {th.home.codeLabel}
        <input value={code} maxLength={6} onChange={(e) => setCode(e.target.value.toUpperCase())} />
      </label>
      <button
        disabled={props.busy}
        onClick={() =>
          !trimmed ? setError(th.home.nameRequired) : code.length !== 6 ? setError(th.home.codeRequired) : props.onJoin(code, trimmed)
        }
      >
        {th.home.joinTable}
      </button>
      <p className="notice" role="alert">
        {error || props.notice}
      </p>
    </main>
  );
}

function FinalScores({ view }: { view: TableView }) {
  const game = view.game!;
  const scores = finalScores({ adventurers: ADVENTURERS, seats: game.seats });
  return (
    <main className="final">
      <h1>{th.final.title}</h1>
      <p className="winner">{th.final.winner(scores.filter((s) => s.winner).map((s) => view.seats[s.seat].name))}</p>
      <section className="final-seats">
        {scores.map((s) => (
          <div key={s.seat} className={`final-seat ${s.winner ? 'winner' : ''}`}>
            <h2>
              {view.seats[s.seat].name}
              {s.seat === view.you && ` (${th.table.you})`}: {th.final.points(s.total)}
            </h2>
            <ul>
              {s.adventurers.map((a, i) => (
                <li key={i}>
                  {game.seats[s.seat].guild[i].bottled ? th.table.bottledCurse : th.adventurers[a.adventurerId]}: {th.final.points(a.points)}
                  {a.vialSilver !== undefined && ` ${th.final.vial(a.vialSilver)}`}
                </li>
              ))}
              <li>{th.final.charms(s.charms)}</li>
              <li>{th.final.silverLeft(s.silver)}</li>
            </ul>
          </div>
        ))}
      </section>
    </main>
  );
}

function Table({ view, notice, onAction }: { view: TableView; notice: string; onAction: (a: Action) => void }) {
  const [picked, setPicked] = useState<Pick<PlaceAction, 'adventurerId' | 'type' | 'neighbor'> | null>(null);
  const { game, you } = view;
  const [moonfall, setMoonfall] = useState(false);
  const previous = useRef(game);
  useEffect(() => {
    const before = previous.current;
    previous.current = game;
    // A new Round began with the Moon switched: that was Moonfall (it never fires once a market has closed).
    if (!before || !game || before.activeSeat === game.activeSeat || game.activeSeat !== game.firstSeat || turnsUntilMoonfall(game) === null) return;
    setMoonfall(true);
    // no cleanup: a quick next move must not cancel the hide timer
    setTimeout(() => setMoonfall(false), 4000);
  }, [game]);

  if (!game) return null;
  const moonfallIn = game.phase === 'playing' ? turnsUntilMoonfall(game) : null;

  const myTurn = game.phase === 'playing' && game.activeSeat === you;
  const status =
    game.phase === 'ended'
      ? th.table.gameOver
      : myTurn
        ? picked
          ? th.table.pickSpot
          : th.table.yourTurn
        : th.table.theirTurn(view.seats[game.activeSeat].name);

  return (
    <main className="table">
      <header>
        <h1>{th.title}</h1>
        <span>
          {th.table.roomCode} {view.roomCode}
        </span>
      </header>
      <p className="status">
        {status}
        {moonfallIn !== null && <span className="moonfall-in"> · {th.table.moonfallIn(moonfallIn)}</span>}
      </p>
      {moonfall && (
        <p className="moonfall" role="status">
          {th.table.moonfall(th.markets[game.moon])}
        </p>
      )}
      <p className="notice" role="alert">
        {notice}
      </p>
      {myTurn && game.seats[you].charms > 0 && !game.charmSpent && (
        <div className="charms">
          {game.markets[otherMarket(game.moon)].faceUp.length > 0 && (
            <button onClick={() => onAction({ type: 'moveMoon' })}>{th.table.moveMoon}</button>
          )}
          <button onClick={() => onAction({ type: 'refreshMarket' })}>{th.table.refreshMarket}</button>
        </div>
      )}
      {picked?.neighbor && (
        <div className="neighbor">
          {(['before', 'after'] as const).map((side) => {
            const n = game.seats.length;
            const seat = (you + (side === 'before' ? n - 1 : 1)) % n;
            return (
              <button key={side} className={picked.neighbor === side ? 'picked' : ''} onClick={() => setPicked({ ...picked, neighbor: side })}>
                {(side === 'before' ? th.table.neighborBefore : th.table.neighborAfter)(view.seats[seat].name)}
              </button>
            );
          })}
        </div>
      )}
      <section className="markets">
        {(['moonlit', 'daylight'] as Market[]).map((market) => (
          <div key={market} className={`market ${market} ${game.moon === market ? 'open' : ''}`}>
            <h2>
              {th.markets[market]} {game.moon === market && `(${th.table.moon})`}
            </h2>
            <div className="cards">
              {game.markets[market].faceUp.map((id) => {
                const cost = hireCost(ADVENTURERS, game.seats[you].guild, id);
                return (
                  <div key={id} className="offer">
                    <button
                      className={`card ${market} ${picked?.adventurerId === id && picked.type === 'hire' ? 'picked' : ''}`}
                      disabled={!myTurn || game.moon !== market || cost > game.seats[you].silver}
                      onClick={() =>
                        setPicked({ adventurerId: id, type: 'hire', ...(byId[id].ability?.some((e) => e.to === 'neighbor') && { neighbor: 'after' as const }) })
                      }
                    >
                      <strong>{th.adventurers[id]}</strong>
                      <small>{th.table.cost(cost)}</small>
                      {th.cardText[id].map((line) => (
                        <small key={line}>{line}</small>
                      ))}
                    </button>
                    <button
                      className={`bottle ${picked?.adventurerId === id && picked.type === 'bottle' ? 'picked' : ''}`}
                      disabled={!myTurn || game.moon !== market}
                      onClick={() => setPicked({ adventurerId: id, type: 'bottle' })}
                    >
                      {th.table.bottle}
                    </button>
                  </div>
                );
              })}
            </div>
            <small>{th.table.deckCount(game.markets[market].deckCount)}</small>
            <small className="discard">
              {th.table.discard(game.markets[market].discard.length)} {game.markets[market].discard.map((id) => th.adventurers[id]).join(', ')}
            </small>
          </div>
        ))}
      </section>
      <section className="guilds">
        {game.seats.map((seat, i) => {
          // Show the Guild's placed cards plus, on your turn (or while empty), the spots it may grow into.
          const spots = i === you && myTurn ? legalSpots(seat.guild) : [];
          const cells = [...seat.guild, ...(seat.guild.length ? spots : legalSpots([]))];
          const rows = cells.map((c) => c.row);
          const cols = cells.map((c) => c.col);
          const [top, left] = [Math.min(...rows), Math.min(...cols)];
          const [height, width] = [Math.max(...rows) - top + 1, Math.max(...cols) - left + 1];
          return (
            <div key={i} className={`guild ${i === game.activeSeat ? 'active' : ''}`}>
              <h2>
                {th.table.guild} {view.seats[i].name} {i === you && `(${th.table.you})`}
              </h2>
              <p className="resources">{th.table.resources(seat.silver, seat.charms)}</p>
              <div className="grid" style={{ gridTemplateColumns: `repeat(${width}, 110px)` }}>
                {Array.from({ length: width * height }, (_, cell) => {
                  const row = top + Math.floor(cell / width);
                  const col = left + (cell % width);
                  const placed = seat.guild.find((p) => p.row === row && p.col === col);
                  if (placed?.bottled)
                    return (
                      <div key={cell} className="card bottled">
                        <strong>{th.table.bottledCurse}</strong>
                      </div>
                    );
                  if (placed)
                    return (
                      <div key={cell} className={`card ${byId[placed.adventurerId].market}`}>
                        <strong>{th.adventurers[placed.adventurerId]}</strong>
                        {th.cardText[placed.adventurerId].map((line) => (
                          <small key={line}>{line}</small>
                        ))}
                      </div>
                    );
                  if (!spots.some((s) => s.row === row && s.col === col)) return <div key={cell} className="gap" />;
                  return (
                    <button
                      key={cell}
                      className="spot"
                      disabled={picked === null}
                      onClick={() => {
                        onAction({ ...picked!, row, col });
                        setPicked(null);
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
