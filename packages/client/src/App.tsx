import { useState } from 'react';
import { Client, CloseCode, type Room } from '@colyseus/sdk';
import { ADVENTURERS, GUILD_SIZE, type Market, type Placement } from '@night-bazaar/engine';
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
  return <Table view={view} notice={notice} onHire={(action) => room.send('action', { type: 'hire', ...action })} />;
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

function Table({ view, notice, onHire }: { view: TableView; notice: string; onHire: (a: Placement) => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const { game, you } = view;

  if (!game) return null;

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
      <p className="status">{status}</p>
      <p className="notice" role="alert">
        {notice}
      </p>
      <section className="markets">
        {(['moonlit', 'daylight'] as Market[]).map((market) => (
          <div key={market} className={`market ${market} ${game.moon === market ? 'open' : ''}`}>
            <h2>
              {th.markets[market]} {game.moon === market && `(${th.table.moon})`}
            </h2>
            <div className="cards">
              {game.markets[market].faceUp.map((id) => (
                <button
                  key={id}
                  className={`card ${market} ${picked === id ? 'picked' : ''}`}
                  disabled={!myTurn || game.moon !== market}
                  onClick={() => setPicked(id)}
                >
                  <strong>{th.adventurers[id]}</strong>
                  <small>{th.table.cost(byId[id].cost)}</small>
                </button>
              ))}
            </div>
            <small>{th.table.deckCount(game.markets[market].deckCount)}</small>
          </div>
        ))}
      </section>
      <section className="guilds">
        {game.seats.map((seat, i) => (
          <div key={i} className={`guild ${i === game.activeSeat ? 'active' : ''}`}>
            <h2>
              {th.table.guild} {view.seats[i].name} {i === you && `(${th.table.you})`}
            </h2>
            <div className="grid">
              {Array.from({ length: GUILD_SIZE * GUILD_SIZE }, (_, cell) => {
                const row = Math.floor(cell / GUILD_SIZE);
                const col = cell % GUILD_SIZE;
                const placed = seat.guild.find((p) => p.row === row && p.col === col);
                if (placed)
                  return (
                    <div key={cell} className={`card ${byId[placed.adventurerId].market}`}>
                      <strong>{th.adventurers[placed.adventurerId]}</strong>
                    </div>
                  );
                const canPlace = i === you && myTurn && picked !== null;
                return (
                  <button
                    key={cell}
                    className="spot"
                    disabled={!canPlace}
                    onClick={() => {
                      onHire({ adventurerId: picked!, row, col });
                      setPicked(null);
                    }}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
