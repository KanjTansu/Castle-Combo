import { useEffect, useMemo, useState } from 'react';
import { applyAction, createGame, type Action, type GameState } from '@night-bazaar/engine';
import { toGameView, type TableView } from '../../../server/src/view.ts';
import { Home, Table } from '../App.tsx';
import { FinalScores } from '../FinalScores.tsx';
import { sampleCatalog } from '../preview/sampleCatalog.ts';
import { th } from '../th.ts';
import { botStep } from './mockGame.ts';
import { WaitingRoom, type SeatSetting } from './WaitingRoom.tsx';
import './mock.css';

// Development-only (?mock): the whole flow, Home -> waiting room -> Table -> final scores -> play again, with no server.
// The real engine runs in the browser with the sample card catalog; the other Seats are seeded bots.
type Screen = 'home' | 'lobby' | 'table';

const BOT_DELAY_MS = 700;
const randomCode = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('');
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function MockApp() {
  const [screen, setScreen] = useState<Screen>('home');
  const [hostName, setHostName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [others, setOthers] = useState<SeatSetting[]>(['bot', 'bot', 'closed', 'closed']);
  const [game, setGame] = useState<GameState | null>(null);
  const [botRng, setBotRng] = useState(1);
  const [notice, setNotice] = useState('');

  const botCount = others.filter((s) => s === 'bot').length;
  const names = useMemo(() => [hostName, ...Array.from({ length: botCount }, (_, i) => th.mock.botName(i + 1))], [hostName, botCount]);
  // one view per engine state, so the Table sees a new game object only when the game changed
  const gameView = useMemo(() => game && toGameView(game), [game]);

  function enterLobby(name: string, code: string) {
    setHostName(name);
    setRoomCode(code);
    setScreen('lobby');
  }

  function startGame() {
    const seed = Date.now() | 0;
    setGame(createGame({ seatCount: 1 + botCount, adventurers: sampleCatalog }, seed));
    setBotRng(seed ^ 0x9e3779b9);
    setNotice('');
    setScreen('table');
  }

  // Apprentice AI Seats play on their own after a short delay; a Charm action keeps the turn, so this runs again.
  useEffect(() => {
    if (screen !== 'table' || !game || game.phase !== 'playing' || game.activeSeat === 0) return;
    const timer = setTimeout(() => {
      const next = botStep(game, botRng);
      if (!next) return;
      setGame(next.game);
      setBotRng(next.rng);
    }, reducedMotion() ? 0 : BOT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [screen, game, botRng]);

  if (screen === 'home')
    return <Home notice="" busy={false} onCreate={(name) => enterLobby(name, randomCode())} onJoin={(code, name) => enterLobby(name, code)} />;
  if (screen === 'lobby' || !game)
    return (
      <WaitingRoom
        roomCode={roomCode}
        hostName={hostName}
        others={others}
        onCycle={(i) => setOthers((o) => o.map((s, j) => (j === i ? (s === 'closed' ? 'bot' : 'closed') : s)))}
        onStart={startGame}
        onLeave={() => setScreen('home')}
      />
    );
  if (game.phase === 'ended')
    return (
      <FinalScores
        names={names}
        you={0}
        seats={game.seats}
        adventurers={sampleCatalog}
        banner={
          <p className="mock-banner" role="note">
            {th.mock.banner}
          </p>
        }
        onPlayAgain={startGame}
        onHome={() => setScreen('home')}
      />
    );

  const view: TableView = {
    roomCode,
    seats: names.map((name) => ({ status: 'human', name })),
    you: 0,
    host: 0,
    turnTimer: 0,
    game: gameView,
  };
  function act(action: Action) {
    if (!game) return;
    const result = applyAction(game, 0, action);
    if (result.ok) {
      setNotice('');
      setGame(result.state);
    } else setNotice(th.table.rejected);
  }
  return <Table view={view} notice={notice} onAction={act} adventurers={sampleCatalog} />;
}
