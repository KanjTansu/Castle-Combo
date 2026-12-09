import { useEffect, useMemo, useRef, useState } from 'react';
import type { Placement } from '@night-bazaar/engine';
import { toGameView } from '../../../server/src/view.ts';
import type { TableView } from '../../../server/src/view.ts';
import { Home, Table } from '../App.tsx';
import { previewInfoOf, previewSuitsOf } from '../preview/fixture.ts';
import { th } from '../th.ts';
import { FinalScores } from './FinalScores.tsx';
import { botStep, createMockGame, mockHire, mockScores, type MockState } from './mockGame.ts';
import { WaitingRoom, type SeatSetting } from './WaitingRoom.tsx';
import './mock.css';

// Development-only (?mock): the whole flow, Home -> waiting room -> Table -> final scores -> play again, with no server.
// The real engine runs in the browser; Silver, abilities, Moon and scores are the mock-only stand-ins in mockGame.ts.
type Screen = 'home' | 'lobby' | 'table' | 'scores';

const BOT_DELAY_MS = 700;
const randomCode = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('');
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function MockApp() {
  const [screen, setScreen] = useState<Screen>('home');
  const [hostName, setHostName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [others, setOthers] = useState<SeatSetting[]>(['bot', 'bot', 'closed', 'closed']);
  const [mock, setMock] = useState<MockState | null>(null);
  const [notice, setNotice] = useState('');

  const botCount = others.filter((s) => s === 'bot').length;
  const names = useMemo(() => [hostName, ...Array.from({ length: botCount }, (_, i) => th.mock.botName(i + 1))], [hostName, botCount]);

  function enterLobby(name: string, code: string) {
    setHostName(name);
    setRoomCode(code);
    setScreen('lobby');
  }

  function startGame() {
    setMock(createMockGame(1 + botCount, Date.now()));
    setNotice('');
    setScreen('table');
  }

  // Apprentice AI Seats play on their own after a short delay.
  const active = mock?.game.activeSeat;
  const playing = screen === 'table' && mock?.game.phase === 'playing';
  useEffect(() => {
    if (!playing || active === 0) return;
    const timer = setTimeout(() => setMock((m) => (m && m.game.phase === 'playing' && m.game.activeSeat !== 0 ? (botStep(m) ?? m) : m)), reducedMotion() ? 0 : BOT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [playing, active, mock?.hires]);

  const seeScores = useRef<HTMLButtonElement>(null);
  const ended = screen === 'table' && mock?.game.phase === 'ended';
  useEffect(() => {
    if (ended) seeScores.current?.focus();
  }, [ended]);

  if (screen === 'home')
    return (
      <Home notice="" busy={false} onCreate={(name) => enterLobby(name, randomCode())} onJoin={(code, name) => enterLobby(name, code)} />
    );
  if (screen === 'lobby')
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
  if (!mock) return null;

  if (screen === 'scores')
    return <FinalScores names={names} results={mockScores(mock)} onPlayAgain={startGame} onHome={() => setScreen('home')} />;

  const view: TableView = { roomCode, seats: names.map((name) => ({ name })), you: 0, game: toGameView(mock.game) };
  const resources = mock.silver.map((silver, i) => ({ silver, charms: mock.charms[i] }));
  function hire(placement: Placement) {
    if (!mock) return;
    const res = mockHire(mock, 0, { type: 'hire', ...placement });
    if (res.ok) {
      setNotice('');
      setMock(res.state);
    } else setNotice(th.table.rejected);
  }

  return (
    <>
      <Table view={view} notice={notice} onHire={hire} presentation={{ suitsOf: previewSuitsOf, infoOf: previewInfoOf, resources }} />
      {ended && (
        <div className="mock-end-bar">
          <button ref={seeScores} type="button" className="mock-primary" onClick={() => setScreen('scores')}>
            {th.mock.seeScores}
          </button>
        </div>
      )}
    </>
  );
}
