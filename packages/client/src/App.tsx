import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Client, CloseCode, type Room } from '@colyseus/sdk';
import {
  ADVENTURERS,
  hireCost,
  legalSpots,
  otherMarket,
  previewPlacement,
  projectedScores,
  turnsUntilMoonfall,
  type Action,
  type AdventurerDef,
  type Market,
  type PlaceAction,
} from '@night-bazaar/engine';
import { isAi, type GameView, type TableView } from '../../server/src/view.ts';
import { indexById } from './catalog.ts';
import { AdventurerCard, nameOf } from './components/AdventurerCard.tsx';
import { effectTokens } from './cardText.ts';
import { startHire, type Picked } from './hirePick.ts';
import { suitsLeft } from './suitsLeft.ts';
import { SuitIcon } from './components/SuitIcon.tsx';
import { BottleGlyph, CardText, MarketGlyph, MoonGlyph } from './components/CardText.tsx';
import { CardZoomProvider } from './components/CardZoom.tsx';
import { useZoomTrigger } from './components/cardZoomContext.ts';
import { GuildView } from './components/GuildView.tsx';
import { OpponentPanel } from './components/OpponentPanel.tsx';
import { ProjectedScore, ResourceBadge, ResourcePip } from './components/ResourceBadge.tsx';
import { FinalScores } from './FinalScores.tsx';
import { IconLegend } from './components/IconLegend.tsx';
import { isMuted, setMuted, turnChime } from './sound.ts';
import { version } from '../../../package.json';
import { AdventurerPortrait } from './components/AdventurerPortrait.tsx';
import { HomeBackdrop } from './components/HomeBackdrop.tsx';
import { homeCast } from './homeCast.ts';
import { th } from './th.ts';
import { WaitingRoom } from './WaitingRoom.tsx';

// Where this tab keeps its reconnection token, so a reload or a dropped connection can return to the same Seat.
const RESUME_KEY = 'night-bazaar-reconnect';
const client = new Client(import.meta.env.DEV ? 'http://localhost:2567' : window.location.origin);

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
        sessionStorage.setItem(RESUME_KEY, joined.reconnectionToken);
        // an AI Seat goes by the name the host typed, or its default name; once the game runs it is marked as an AI
        const aiName = (s: TableView['seats'][number]) => s.name || th.waiting.aiNames[(s.aiName ?? 0) % th.waiting.aiNames.length];
        setView({ ...v, seats: v.seats.map((s) => (isAi(s.status) ? { ...s, name: v.game ? th.waiting.aiName(aiName(s)) : aiName(s) } : s)) });
        setNotice('');
      });
      joined.onMessage('rejected', () => setNotice(th.table.rejected));
      // the connection dropped: Colyseus keeps trying to reconnect by itself for a while
      joined.onDrop(() => setNotice(th.table.reconnecting));
      joined.onReconnect(() => setNotice(''));
      joined.onLeave((code) => {
        // after a dropped connection the token stays, so a reload can still return to the Seat
        if (code === CloseCode.CONSENTED) sessionStorage.removeItem(RESUME_KEY);
        setRoom(null);
        setView(null);
        setNotice(code === CloseCode.CONSENTED ? '' : th.home.disconnected);
      });
      joined.send('sync');
      setRoom(joined);
    } catch (error) {
      sessionStorage.removeItem(RESUME_KEY);
      // a stored token whose Table is gone fails quietly: the player just sees the home screen
      setNotice(failure && joinErrorText(error, failure));
    } finally {
      setBusy(false);
    }
  }

  // A reloaded tab returns to its Seat with the stored reconnection token.
  const resumed = useRef(false);
  useEffect(() => {
    const token = sessionStorage.getItem(RESUME_KEY);
    if (!token || resumed.current) return;
    resumed.current = true;
    void enter(() => client.reconnect(token), '');
  }, []); // once, on load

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
  if (view.game.phase === 'ended')
    return (
      <FinalScores
        names={view.seats.map((s) => (s.takeover ? th.table.takeoverName(s.name) : s.name))}
        you={view.you}
        seats={view.game.seats}
        adventurers={ADVENTURERS}
        onPlayAgain={view.you === view.host ? () => room.send('rematch') : undefined}
        note={view.you === view.host ? undefined : th.final.waitingForRematch}
        onHome={() => room.leave()}
      />
    );
  return <Table view={view} notice={notice} onAction={(action) => room.send('action', action)} />;
}

export function Home(props: { notice: string; busy: boolean; onCreate: (name: string) => void; onJoin: (code: string, name: string) => void }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const trimmed = name.trim();
  const [cast] = useState(() => homeCast(ADVENTURERS)); // drawn once per visit

  return (
    <main className="home">
      <HomeBackdrop />
      <div className="home-cast" aria-hidden="true">
        {cast.map((def) => (
          <span key={def.id}>
            <AdventurerPortrait def={def} />
          </span>
        ))}
      </div>
      <h1>{th.title}</h1>
      <p className="home-tagline">{th.home.tagline}</p>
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
        className="secondary"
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
      <footer className="home-foot">
        <span>{th.home.credit}</span>
        <span>{th.home.version(version)}</span>
      </footer>
    </main>
  );
}

interface TableProps {
  view: TableView;
  notice: string;
  onAction: (a: Action) => void;
  /** the card catalog for every lookup; the dev pages pass a sample catalog */
  adventurers?: AdventurerDef[];
}

// Three columns under a top bar: Markets | your Guild | opponent rail (docs/art-direction.md).
const bothMarketsOpen = (game: GameView) => game.markets.moonlit.faceUp.length > 0 && game.markets.daylight.faceUp.length > 0;

export function Table({ view, notice, onAction, adventurers = ADVENTURERS }: TableProps) {
  const [picked, setPicked] = useState<Picked | null>(null);
  const neighborLabel = useId();
  const choiceLabel = useId();
  const { game, you } = view;
  const [moonfall, setMoonfall] = useState(false);
  const [muted, setMutedState] = useState(isMuted);
  const previous = useRef(game);
  useEffect(() => {
    const before = previous.current;
    previous.current = game;
    // The turn Moonfall was due after has ended with both markets still open: that was Moonfall.
    if (!before || !game || before.activeSeat === game.activeSeat || turnsUntilMoonfall(before) !== 1 || !bothMarketsOpen(game)) return;
    setMoonfall(true);
    // no cleanup: a quick next move must not cancel the hide timer
    setTimeout(() => setMoonfall(false), 4000);
  }, [game]);
  const defs = useMemo(() => indexById(adventurers), [adventurers]);
  const yourTurnNow = !!game && game.phase === 'playing' && game.activeSeat === you && !view.seats[you].takeover;
  useEffect(() => {
    if (yourTurnNow) turnChime();
  }, [yourTurnNow]);

  if (!game) return null;
  const moonfallIn = turnsUntilMoonfall(game);
  // Moonfall is over for good once the game ends or a market closes: then there is nothing to count.
  const moonfallCounts = game.phase === 'playing' && bothMarketsOpen(game);
  const me = game.seats[you];
  // the engine's own projection, so the numbers shown match what the server will apply
  const position = { adventurers, seats: game.seats };
  const projected = projectedScores(position);
  // while your Seat is under Takeover the AI plays it, so nothing is offered to you
  const myTurn = game.phase === 'playing' && game.activeSeat === you && !view.seats[you].takeover;
  // a pick only stands while the card is still in the open market on your turn (a refreshed market drops it)
  const pick = myTurn && picked && game.markets[game.moon].faceUp.includes(picked.adventurerId) ? picked : null;
  const canCharm = myTurn && me.charms > 0 && !game.charmSpent;
  const n = game.seats.length;
  const neighborSeat = (side: 'before' | 'after') => (you + (side === 'before' ? n - 1 : 1)) % n;
  const status =
    game.phase === 'ended'
      ? th.table.gameOver
      : myTurn
        ? pick
          ? th.table.pickSpot
          : th.table.yourTurn
        : game.activeSeat === you
          ? th.table.takeoverYou
          : th.table.theirTurn(view.seats[game.activeSeat].name);

  return (
    <CardZoomProvider>
      <main className="table">
        <header className="topbar">
          <h1>{th.title}</h1>
          <span className="room">
            {th.table.roomCode} {view.roomCode}
          </span>
          <p className="status" title={status}>
            {status}
          </p>
          <TurnCountdown view={view} />
          <button
            type="button"
            className="chip-btn"
            aria-pressed={muted}
            title={muted ? th.table.soundOff : th.table.soundOn}
            aria-label={th.table.turnSound}
            onClick={() => {
              setMuted(!muted);
              setMutedState(!muted);
            }}
          >
            {muted ? '🔕' : '🔔'}
          </button>
          <IconLegend />
          <p className="notice" role="alert">
            {notice}
          </p>
        </header>
        {/* an overlay toast: it never takes layout space; the live region stays mounted so the news is announced */}
        <p className={`moonfall-toast${moonfall ? ' show' : ''}`} role="status">
          {moonfall && (
            <>
              <MoonGlyph />
              {th.table.moonfall(th.markets[game.moon])}
            </>
          )}
        </p>
        <section className="markets">
          {(['moonlit', 'daylight'] as Market[]).map((market) => {
            const open = game.moon === market;
            const stalls = game.markets[market];
            return (
              <div key={market} className={`market ${market}${open ? ' open' : ''}`}>
                <h2>
                  <MarketGlyph market={market} />
                  {th.markets[market]}
                  {open && ' '}
                  {open && <span className="moon-mark">{th.table.moon}</span>}
                  {open && moonfallCounts && (
                    <span className="moonfall-in" title={th.table.moonfallWhy}>
                      <MoonGlyph />
                      {moonfallIn === null ? th.table.noMoonfall : th.table.moonfallIn(moonfallIn)}
                    </span>
                  )}
                </h2>
                <div className="cards">
                  {stalls.faceUp.map((id) => {
                    const def = defs[id];
                    const cost = hireCost(adventurers, me.guild, id);
                    const canAct = myTurn && open;
                    return (
                      <Offer
                        key={id}
                        def={def}
                        cost={cost}
                        canHire={canAct && cost <= me.silver}
                        canBottle={canAct}
                        picked={pick?.adventurerId === id ? pick.type : null}
                        // a second click on the same pick (card or Bottled curse) drops it
                        onHire={() => setPicked(pick?.adventurerId === id && pick.type === 'hire' ? null : startHire(def))}
                        onBottle={() => setPicked(pick?.adventurerId === id && pick.type === 'bottle' ? null : { adventurerId: id, type: 'bottle' })}
                      />
                    );
                  })}
                </div>
                <div className="market-foot">
                  <span>{th.table.deckCount(stalls.deckCount)}</span>
                  <DiscardPile ids={stalls.discard} defs={defs} />
                </div>
                <details className="suits-left">
                  <summary>{th.table.suitsLeft}</summary>
                  <table>
                    <thead>
                      <tr>
                        <td />
                        <th scope="col">{th.table.suitsLeftDeck}</th>
                        <th scope="col">{th.table.suitsLeftFaceUp}</th>
                        <th scope="col">{th.table.suitsLeftDiscard}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {suitsLeft(adventurers, market, stalls, game.seats).map((s) => (
                        <tr key={s.suit}>
                          <th scope="row">
                            <span className="chip-icon">
                              <SuitIcon suit={s.suit} />
                            </span>
                            {th.suits[s.suit]}
                          </th>
                          <td>{s.deck}</td>
                          <td>{s.faceUp}</td>
                          <td>{s.discard}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              </div>
            );
          })}
        </section>
        <section className={`mine${game.activeSeat === you ? ' active' : ''}`}>
          <div className="mine-head">
            <h2>
              {th.table.guild} {view.seats[you].name} ({th.table.you})
            </h2>
            {game.firstSeat === you && <span className="neighbor-mark" title={th.table.openingSeatWhy}>{th.table.openingSeat}</span>}
            {view.seats[you].takeover && <span className="takeover-mark">{th.table.takeover}</span>}
            <ResourceBadge kind="silver" amount={me.silver} label={th.table.silver} />
            <ResourceBadge kind="charm" amount={me.charms} label={th.table.charms} />
            <ProjectedScore points={projected[you]} />
          </div>
          <div className="turn-controls">
            {canCharm && (
              <div className="charm-actions" role="group" aria-label={th.table.charmActions}>
                {game.markets[otherMarket(game.moon)].faceUp.length > 0 && (
                  <button type="button" className="chip-btn" title={th.table.moveMoon} aria-label={th.table.moveMoon} onClick={() => onAction({ type: 'moveMoon' })}>
                    <span className="chip-icon">
                      <ResourcePip kind="charm" />
                    </span>
                    {th.table.moveMoonShort}
                  </button>
                )}
                <button type="button" className="chip-btn" title={th.table.refreshMarket} aria-label={th.table.refreshMarket} onClick={() => onAction({ type: 'refreshMarket' })}>
                  <span className="chip-icon">
                    <ResourcePip kind="charm" />
                  </span>
                  {th.table.refreshMarketShort}
                </button>
              </div>
            )}
            {pick?.neighbor && (
              <div className="neighbor-choice" role="group" aria-labelledby={neighborLabel}>
                <span id={neighborLabel}>{th.table.neighborChoice}</span>
                {(['before', 'after'] as const).map((side) => {
                  const name = view.seats[neighborSeat(side)].name;
                  return (
                    <button
                      key={side}
                      type="button"
                      className={`chip-btn${pick.neighbor === side ? ' picked' : ''}`}
                      aria-pressed={pick.neighbor === side}
                      title={(side === 'before' ? th.table.neighborBefore : th.table.neighborAfter)(name)}
                      onClick={() => setPicked({ ...pick, neighbor: side })}
                    >
                      {(side === 'before' ? th.table.neighborBeforeShort : th.table.neighborAfterShort)(name)}
                    </button>
                  );
                })}
              </div>
            )}
            {pick?.choice !== undefined && (
              <div className="neighbor-choice" role="group" aria-labelledby={choiceLabel}>
                <span id={choiceLabel}>{th.table.abilityChoice}</span>
                {defs[pick.adventurerId].ability!.map((effect) => {
                  if (effect.or === undefined) return null;
                  const side = { ...effect, or: 0 as const }; // worded without the leading "or"
                  return (
                    <button
                      key={effect.or}
                      type="button"
                      className={`chip-btn${pick.choice === effect.or ? ' picked' : ''}`}
                      aria-pressed={pick.choice === effect.or}
                      aria-label={th.effectLine(side)}
                      title={th.effectLine(side)}
                      onClick={() => setPicked({ ...pick, choice: effect.or })}
                    >
                      <CardText tokens={effectTokens(side)} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <div className="guild-fit">
            <div className="guild-box">
              <GuildView
                placements={me.guild}
                defs={defs}
                size="normal"
                layout="own"
                spots={myTurn ? legalSpots(me.guild) : []}
                canPlace={pick !== null}
                preview={pick ? (row, col) => previewPlacement(position, you, { ...pick, row, col }) : undefined}
                onSpot={(row, col) => {
                  if (!pick) return;
                  onAction({ ...pick, row, col });
                  setPicked(null);
                }}
              />
            </div>
          </div>
        </section>
        <aside className="rail" aria-label={th.table.opponents}>
          {/* clockwise from you: the first panel is the Seat after you, the last the Seat before you */}
          {Array.from({ length: n - 1 }, (_, k) => (you + 1 + k) % n).map((i) => (
            <OpponentPanel
              key={i}
              name={view.seats[i].name}
              takeover={view.seats[i].takeover}
              neighbor={n === 2 ? 'both' : i === neighborSeat('after') ? 'after' : i === neighborSeat('before') ? 'before' : undefined}
              opening={i === game.firstSeat}
              active={i === game.activeSeat}
              placements={game.seats[i].guild}
              silver={game.seats[i].silver}
              charms={game.seats[i].charms}
              projected={projected[i]}
              defs={defs}
            />
          ))}
        </aside>
      </main>
    </CardZoomProvider>
  );
}

// The active Seat's turn timer, counting down from the time left that the server sent with this view.
function TurnCountdown({ view }: { view: TableView }) {
  const [seconds, setSeconds] = useState(0);
  const msLeft = view.turnMsLeft;
  useEffect(() => {
    if (msLeft === undefined) return;
    const end = Date.now() + msLeft;
    const tick = () => setSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
    // a new view restarts the count even when the time left is the same number
  }, [view, msLeft]);
  if (msLeft === undefined) return null;
  return (
    <span className={`turn-timer${seconds <= 10 ? ' low' : ''}`} role="timer">
      {th.table.timeLeft(seconds)}
    </span>
  );
}

interface OfferProps {
  def: AdventurerDef;
  cost: number;
  canHire: boolean;
  canBottle: boolean;
  /** how this card is picked, if it is */
  picked: PlaceAction['type'] | null;
  onHire: () => void;
  onBottle: () => void;
}

// One face-up market card (pick it to hire at `cost`) and, under it, the button to take it as a Bottled curse instead.
function Offer({ def, cost, canHire, canBottle, picked, onHire, onBottle }: OfferProps) {
  const bottle = useZoomTrigger<HTMLButtonElement>({ def, cost }, picked === 'bottle');
  return (
    <div className="offer">
      <AdventurerCard def={def} cost={cost} size="normal" picked={picked === 'hire'} disabled={!canHire} onClick={onHire} />
      <button
        ref={bottle.ref}
        type="button"
        className={`bottle-btn${picked === 'bottle' ? ' picked' : ''}`}
        disabled={!canBottle}
        aria-pressed={picked === 'bottle'}
        aria-label={th.table.bottleCard(nameOf(def))}
        title={th.table.bottle}
        onClick={onBottle}
        {...bottle.handlers}
      >
        <span className="chip-icon">
          <BottleGlyph />
        </span>
        {th.table.bottledCurse}
      </button>
    </div>
  );
}

// A market's discard pile: the count, with the names on demand (a popover that takes no layout space).
function DiscardPile({ ids, defs }: { ids: string[]; defs: Record<string, AdventurerDef> }) {
  if (ids.length === 0) return <span className="discard-pile">{th.table.discard(0)}</span>;
  return (
    <details className="discard-pile">
      <summary>{th.table.discard(ids.length)}</summary>
      <ul className="discard-list">
        {ids.map((id, i) => (
          <li key={`${i}:${id}`}>{nameOf(defs[id])}</li>
        ))}
      </ul>
    </details>
  );
}
