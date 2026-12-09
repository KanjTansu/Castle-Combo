import { randomInt } from 'node:crypto';
import { Room, type Client } from '@colyseus/core';
import { ADVENTURERS, aiAction, applyAction, createGame, type Action, type GameState } from '@night-bazaar/engine';
import { MIN_SEATS_TO_START, SEAT_SETTINGS, TURN_TIMERS, isAi, isFilled, toGameView, type SeatStatus, type TableView, type TurnTimer } from './view.ts';

const MAX_SEATS = 5;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const usedCodes = new Set<string>();

function newRoomCode(): string {
  let code: string;
  do code = Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');
  while (usedCodes.has(code));
  usedCodes.add(code);
  return code;
}

interface Seat {
  status: SeatStatus;
  name: string;
  sessionId?: string;
}

export class TableRoom extends Room {
  // The pause before each AI action, so humans can follow what the AI did.
  static aiPauseMs = 1200;
  aiThinking = false;
  // One spare client so a join beyond the last free Seat reaches onJoin and gets 'table-full' or 'table-started'.
  maxClients = MAX_SEATS + 1;
  seats: Seat[] = Array.from({ length: MAX_SEATS }, () => ({ status: 'open', name: '' }));
  hostId = '';
  turnTimer: TurnTimer = 0;
  game: GameState | null = null;

  messages = {
    sync: (client: Client) => this.sendState(client),
    setSeat: (client: Client, message: { seat?: unknown; status?: unknown }) =>
      this.hostSetting(client, () => {
        const seat = Number.isInteger(message?.seat) ? this.seats[message.seat as number] : undefined;
        const status = message?.status;
        if (!seat || seat.status === 'human' || !SEAT_SETTINGS.includes(status as (typeof SEAT_SETTINGS)[number])) return false;
        seat.status = status as SeatStatus;
        return true;
      }),
    setTurnTimer: (client: Client, message: { seconds?: unknown }) =>
      this.hostSetting(client, () => {
        if (!TURN_TIMERS.includes(message?.seconds as TurnTimer)) return false;
        this.turnTimer = message.seconds as TurnTimer;
        return true;
      }),
    start: (client: Client) => {
      if (client.sessionId !== this.hostId) return client.send('rejected', { error: 'not-host' });
      if (this.game) return client.send('rejected', { error: 'illegal-setting' });
      const filled = this.seats.filter((s) => isFilled(s.status));
      if (filled.length < MIN_SEATS_TO_START) return client.send('rejected', { error: 'not-enough-seats' });
      this.seats = filled;
      this.deal();
    },
    // Rematch: a new game at the same Table with the same Seats, AI levels and timer setting.
    rematch: (client: Client) => {
      if (client.sessionId !== this.hostId) return client.send('rejected', { error: 'not-host' });
      if (this.game?.phase !== 'ended') return client.send('rejected', { error: 'illegal-setting' });
      // A human who has left the Table cannot come along; their Seat is dropped so the new game does not wait on it.
      const present = this.seats.filter((s) => s.status !== 'human' || this.clients.some((c) => c.sessionId === s.sessionId));
      if (present.length < MIN_SEATS_TO_START) return client.send('rejected', { error: 'not-enough-seats' });
      this.seats = present;
      this.deal();
    },
    action: (client: Client, action: unknown) => {
      const seat = this.seatOf(client);
      const valid = this.game && seat >= 0 && typeof action === 'object' && action !== null;
      const result = valid ? applyAction(this.game!, seat, action as Action) : ({ ok: false, error: 'illegal-action' } as const);
      if (!result.ok) return client.send('rejected', { error: result.error });
      this.game = result.state;
      this.broadcastState();
    },
  };

  onCreate() {
    this.roomId = newRoomCode();
  }

  onJoin(client: Client, options: { name?: unknown }) {
    const name = typeof options?.name === 'string' ? options.name.trim().slice(0, 20) : '';
    if (!name) throw new Error('name-required');
    if (this.game) throw new Error('table-started');
    const seat = this.seats.find((s) => s.status === 'open');
    if (!seat) throw new Error('table-full');
    Object.assign(seat, { status: 'human', name, sessionId: client.sessionId });
    this.hostId ||= client.sessionId;
    this.broadcastState();
  }

  onLeave(client: Client) {
    // shortcut: a leaving player only frees their Seat before the game starts, ticket 11 adds Takeover
    const seat = this.seats[this.seatOf(client)];
    if (!this.game && seat) Object.assign(seat, { status: 'open', name: '', sessionId: undefined });
    if (client.sessionId === this.hostId) this.hostId = this.seats.find((s) => s.status === 'human' && s.sessionId !== client.sessionId)?.sessionId ?? '';
    this.broadcastState();
  }

  onDispose() {
    usedCodes.delete(this.roomId);
  }

  // Starts a new game for the current Seats and shows it to everyone.
  deal() {
    this.game = createGame({ seatCount: this.seats.length, adventurers: ADVENTURERS }, randomInt(2 ** 31));
    this.broadcastState();
  }

  seatOf(client: Client) {
    return this.seats.findIndex((s) => s.sessionId === client.sessionId);
  }

  // Applies a waiting-room setting from the host and shows it to everyone.
  hostSetting(client: Client, apply: () => boolean) {
    if (client.sessionId !== this.hostId) return client.send('rejected', { error: 'not-host' });
    if (this.game || !apply()) return client.send('rejected', { error: 'illegal-setting' });
    this.broadcastState();
  }

  sendState(client: Client) {
    const view: TableView = {
      roomCode: this.roomId,
      seats: this.seats.map((s) => ({ status: s.status, name: s.name })),
      you: this.seatOf(client),
      host: this.seats.findIndex((s) => s.sessionId === this.hostId),
      turnTimer: this.turnTimer,
      game: this.game && toGameView(this.game),
    };
    client.send('state', view);
  }

  broadcastState() {
    for (const client of this.clients) this.sendState(client);
    this.playAi();
  }

  // When the active Seat is an AI, plays one action for it after the pause. A Charm action keeps the turn, so the
  // broadcast that follows schedules the next one.
  playAi() {
    if (this.aiThinking || this.game?.phase !== 'playing') return;
    const seat = this.game.activeSeat;
    const level = this.seats[seat].status;
    if (!isAi(level)) return;
    this.aiThinking = true;
    this.clock.setTimeout(() => {
      this.aiThinking = false;
      const action = this.game && aiAction(level, this.game, seat);
      const result = action && applyAction(this.game!, seat, action);
      if (!result || !result.ok) return;
      this.game = result.state;
      this.broadcastState();
    }, TableRoom.aiPauseMs);
  }
}
