import type { Room } from '@colyseus/sdk';
import { MIN_SEATS_TO_START, SEAT_SETTINGS, TURN_TIMERS, isFilled, type TableView } from '../../server/src/view.ts';
import { th } from './th.ts';

export function WaitingRoom({ view, room, notice }: { view: TableView; room: Room; notice: string }) {
  const isHost = view.you === view.host;
  const filled = view.seats.filter((s) => isFilled(s.status)).length;

  return (
    <main className="waiting">
      <h1>{th.waiting.title}</h1>
      <h2>{th.table.roomCode}</h2>
      <p className="room-code">{view.roomCode}</p>
      <p>{th.waiting.shareCode}</p>
      <ol className="seats">
        {view.seats.map((seat, i) => (
          <li key={i} className={`seat ${seat.status}`}>
            <span>{th.waiting.seat(i + 1)}</span>
            <strong>
              {seat.status === 'human' ? seat.name : th.waiting[seat.status]}
              {i === view.host && ` (${th.waiting.host})`}
              {i === view.you && ` (${th.table.you})`}
            </strong>
            {isHost && seat.status !== 'human' && (
              <select aria-label={th.waiting.seatSetting(i + 1)} value={seat.status} onChange={(e) => room.send('setSeat', { seat: i, status: e.target.value })}>
                {SEAT_SETTINGS.map((status) => (
                  <option key={status} value={status}>
                    {th.waiting[status]}
                  </option>
                ))}
              </select>
            )}
          </li>
        ))}
      </ol>
      <label className="timer">
        {th.waiting.turnTimer}{' '}
        {isHost ? (
          <select value={view.turnTimer} onChange={(e) => room.send('setTurnTimer', { seconds: Number(e.target.value) })}>
            {TURN_TIMERS.map((s) => (
              <option key={s} value={s}>
                {th.waiting.timer(s)}
              </option>
            ))}
          </select>
        ) : (
          <strong>{th.waiting.timer(view.turnTimer)}</strong>
        )}
      </label>
      {isHost ? (
        <button className="primary" disabled={filled < MIN_SEATS_TO_START} onClick={() => room.send('start')}>
          {th.waiting.start}
        </button>
      ) : (
        <p>{th.waiting.waitingForHost}</p>
      )}
      {isHost && filled < MIN_SEATS_TO_START && <p>{th.waiting.needPlayers}</p>}
      <button className="secondary" onClick={() => room.leave()}>{th.waiting.leave}</button>
      <p className="notice" role="alert">
        {notice}
      </p>
    </main>
  );
}
