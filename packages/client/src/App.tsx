import { useRef, useState } from 'react';
import { Client, type Room } from '@colyseus/sdk';
import type { Market, Placement } from '@night-bazaar/engine';
import type { TableView } from '../../server/src/view.ts';
import { AdventurerCard } from './components/AdventurerCard.tsx';
import { CardZoomProvider } from './components/CardZoom.tsx';
import { GuildView } from './components/GuildView.tsx';
import { OpponentPanel } from './components/OpponentPanel.tsx';
import { ResourceBadge } from './components/ResourceBadge.tsx';
import type { CardInfo } from './cardInfo.ts';
import { adventurerById } from './catalog.ts';
import type { Suit } from './suits.ts';
import { th } from './th.ts';

const client = new Client(import.meta.env.DEV ? 'http://localhost:2567' : window.location.origin);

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
      joined.onLeave(() => {
        setRoom(null);
        setView(null);
        setNotice(th.home.disconnected);
      });
      joined.send('sync');
      setRoom(joined);
    } catch {
      setNotice(failure);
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
  return <Table view={view} notice={notice} onHire={(action) => room.send('action', { type: 'hire', ...action })} />;
}

export function Home(props: { notice: string; busy: boolean; onCreate: (name: string) => void; onJoin: (code: string, name: string) => void }) {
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

// shortcut: Suits, card info (ability, scoring, discount, Moon icon), Silver, Charms and Seats beyond 2 are not in the engine or the view yet (tickets 06 and 13, 02, 09),
// so the live game passes no presentation; only the development ?preview table does.
export interface Presentation {
  suitsOf?: (adventurerId: string) => Suit[] | undefined;
  infoOf?: (adventurerId: string) => CardInfo | undefined;
  resources?: { silver: number; charms: number }[];
}

export function Table({ view, notice, onHire, presentation }: { view: TableView; notice: string; onHire: (a: Placement) => void; presentation?: Presentation }) {
  const [picked, setPicked] = useState<string | null>(null);
  const mine = useRef<HTMLElement>(null);
  const { game, you } = view;

  if (!game)
    return (
      <main className="waiting">
        <h2>{th.table.roomCode}</h2>
        <p className="room-code">{view.roomCode}</p>
        <p>{th.table.waitingForPlayer}</p>
      </main>
    );

  const myTurn = game.phase === 'playing' && game.activeSeat === you;
  const status =
    game.phase === 'ended'
      ? th.table.gameOver
      : myTurn
        ? picked
          ? th.table.pickSpot
          : th.table.yourTurn
        : th.table.theirTurn(view.seats[game.activeSeat].name);
  const suitsOf = presentation?.suitsOf;
  const infoOf = presentation?.infoOf;
  const resources = presentation?.resources;

  return (
    <CardZoomProvider avoidRef={mine}>
      <main className="table">
        <header className="topbar">
          <h1>{th.title}</h1>
          <span className="room">
            {th.table.roomCode} {view.roomCode}
          </span>
          <p className="status">{status}</p>
          <p className="notice" role="alert">
            {notice}
          </p>
        </header>
        <section className="markets">
          {(['moonlit', 'daylight'] as Market[]).map((market) => (
            <div key={market} className={`market ${market} ${game.moon === market ? 'open' : ''}`}>
              <h2>
                {th.markets[market]}
                {game.moon === market && ' '}
                {game.moon === market && <span className="moon-mark">{th.table.moon}</span>}
              </h2>
              <div className="cards">
                {game.markets[market].faceUp.map((id) => (
                  <AdventurerCard
                    key={id}
                    name={th.adventurers[id]}
                    market={market}
                    cost={adventurerById[id].cost}
                    suits={suitsOf?.(id)}
                    info={infoOf?.(id)}
                    size="normal"
                    picked={picked === id}
                    disabled={!myTurn || game.moon !== market}
                    onClick={() => setPicked(id)}
                  />
                ))}
              </div>
              <small>{th.table.deckCount(game.markets[market].deckCount)}</small>
            </div>
          ))}
        </section>
        {view.seats[you] && game.seats[you] && (
          <section ref={mine} className={`mine${game.activeSeat === you ? ' active' : ''}`}>
            <div className="mine-head">
              <h2>
                {th.table.guild} {view.seats[you].name} ({th.table.you})
              </h2>
              <ResourceBadge kind="silver" amount={resources?.[you]?.silver} label={th.table.silver} />
              <ResourceBadge kind="charm" amount={resources?.[you]?.charms} label={th.table.charms} />
            </div>
            <GuildView
              placements={game.seats[you].guild}
              size="normal"
              suitsOf={suitsOf}
              infoOf={infoOf}
              canPlace={myTurn && picked !== null}
              onSpot={(row, col) => {
                onHire({ adventurerId: picked!, row, col });
                setPicked(null);
              }}
            />
          </section>
        )}
        <aside className="rail" aria-label={th.table.opponents}>
          {game.seats.map(
            (seat, i) =>
              i !== you && (
                <OpponentPanel
                  key={i}
                  name={view.seats[i].name}
                  active={i === game.activeSeat}
                  placements={seat.guild}
                  silver={resources?.[i]?.silver}
                  charms={resources?.[i]?.charms}
                  suitsOf={suitsOf}
                  infoOf={infoOf}
                />
              ),
          )}
        </aside>
      </main>
    </CardZoomProvider>
  );
}
