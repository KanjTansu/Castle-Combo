import { th } from '../th.ts';

export type SeatSetting = 'closed' | 'bot';

interface Props {
  roomCode: string;
  hostName: string;
  /** settings for Seats 2-5 */
  others: SeatSetting[];
  onCycle: (index: number) => void;
  onStart: () => void;
  onLeave: () => void;
}

// The mock's own waiting room (the real one needs a server): Seat 1 is you (the Host); each other Seat cycles closed / Apprentice AI bot.
export function WaitingRoom({ roomCode, hostName, others, onCycle, onStart, onLeave }: Props) {
  const filled = 1 + others.filter((s) => s === 'bot').length;
  const label = (s: SeatSetting) => (s === 'bot' ? th.mock.seatBot : th.waiting.closed);
  return (
    <main className="mock-screen mock-lobby">
      <p className="mock-banner" role="note">
        {th.mock.banner}
      </p>
      <h1>{th.waiting.title}</h1>
      <p className="mock-code-label">{th.table.roomCode}</p>
      <p className="room-code">{roomCode}</p>
      <ul className="mock-seats" aria-label={th.mock.seats}>
        <li className="mock-seat mock-seat-you">
          <span className="mock-seat-no">{th.waiting.seat(1)}</span>
          <span className="mock-seat-name">
            {hostName} ({th.table.you})
          </span>
          <span className="mock-seat-state">{th.waiting.host}</span>
        </li>
        {others.map((setting, i) => (
          <li key={i} className="mock-seat">
            <span className="mock-seat-no">{th.waiting.seat(i + 2)}</span>
            <button
              type="button"
              className={`mock-seat-toggle mock-seat-${setting}`}
              aria-label={th.mock.seatToggle(i + 2, label(setting))}
              onClick={() => onCycle(i)}
            >
              {label(setting)}
            </button>
          </li>
        ))}
      </ul>
      {filled < 2 && <p className="mock-hint">{th.waiting.needPlayers}</p>}
      <div className="mock-actions">
        <button type="button" className="mock-primary" disabled={filled < 2} onClick={onStart}>
          {th.waiting.start}
        </button>
        <button type="button" onClick={onLeave}>
          {th.waiting.leave}
        </button>
      </div>
    </main>
  );
}
