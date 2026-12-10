import { randomInt } from 'node:crypto';
import { Room, type Client } from '@colyseus/core';
import { ADVENTURERS, aiAction, applyAction, createGame, type Action, type AiLevel, type GameState } from '@night-bazaar/engine';
import { AI_NAME_COUNT, MIN_SEATS_TO_START, SEAT_SETTINGS, TURN_TIMERS, isAi, isFilled, toGameView, type SeatStatus, type TableView, type TurnTimer } from './view.ts';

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
  /** an AI Seat's default name, by number; no two AI Seats share one */
  aiName?: number;
  /** absent once the human has left the Table for good */
  sessionId?: string;
  /** Takeover: the Veteran AI is playing this human's Seat */
  takeover?: boolean;
  /** runs while the human is disconnected; Takeover starts when it fires */
  grace?: Timeout;
}

type Timeout = ReturnType<Room['clock']['setTimeout']>;

export class TableRoom extends Room {
  // The pause before each AI action, so humans can follow what the AI did.
  static aiPauseMs = 1200;
  aiThinking = false;
  // How long a human may stay disconnected before Takeover starts.
  static disconnectGraceMs = 30_000;
  // How long a disconnected human's Seat is kept for them to reconnect; after it they have left the Table for good.
  static seatHoldMs = 600_000;
  turnTimeout?: Timeout;
  /** when the running turn timer ends (Date.now() time); 0 when none is running */
  turnEndsAt = 0;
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
        if (!isAi(seat.status)) Object.assign(seat, { name: '', aiName: undefined });
        else if (seat.aiName === undefined) {
          // a random default name no other AI Seat has (MAX_SEATS is below AI_NAME_COUNT, so one is always free)
          const free = Array.from({ length: AI_NAME_COUNT }, (_, i) => i).filter((i) => !this.seats.some((s) => s.aiName === i));
          seat.aiName = free[randomInt(free.length)];
        }
        return true;
      }),
    // The host names an AI Seat; humans bring their own name.
    setName: (client: Client, message: { seat?: unknown; name?: unknown }) =>
      this.hostSetting(client, () => {
        const seat = Number.isInteger(message?.seat) ? this.seats[message.seat as number] : undefined;
        const name = typeof message?.name === 'string' ? message.name.trim().slice(0, 20) : '';
        if (!seat || !isAi(seat.status) || !name) return false;
        seat.name = name;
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
      // A human who has left the Table for good cannot come along; their Seat is dropped. A human who is only
      // disconnected keeps their Seat, under Takeover until they reconnect.
      const present = this.seats.filter((s) => s.status !== 'human' || s.sessionId);
      if (present.length < MIN_SEATS_TO_START) return client.send('rejected', { error: 'not-enough-seats' });
      this.seats = present;
      this.deal();
    },
    action: (client: Client, action: unknown) => {
      const seat = this.seatOf(client);
      // A Seat under Takeover is the AI's to play until it is handed back.
      const valid = this.game && seat >= 0 && !this.seats[seat].takeover && typeof action === 'object' && action !== null;
      const result = valid ? this.play(seat, action as Action) : ({ ok: false, error: 'illegal-action' } as const);
      if (!result.ok) client.send('rejected', { error: result.error });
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

  // A player's connection dropped mid-game: their Seat is kept for them, and Takeover starts if they stay away.
  // (In the waiting room nothing is kept, so onLeave frees the Seat.)
  onDrop(client: Client) {
    const seat = this.seats[this.seatOf(client)];
    if (!this.game || !seat) return;
    void this.allowReconnection(client, TableRoom.seatHoldMs / 1000);
    seat.grace = this.after(() => {
      seat.takeover = true;
      this.broadcastState();
    }, TableRoom.disconnectGraceMs);
  }

  // The player is back (Colyseus matched their reconnection token to their old session): the Seat is theirs again.
  onReconnect(client: Client) {
    const index = this.seatOf(client);
    const seat = this.seats[index];
    if (!seat) return;
    seat.grace?.clear();
    if (seat.takeover) {
      seat.takeover = false;
      // handed back in the middle of their own turn: they get a full turn timer
      if (this.game?.activeSeat === index) this.startTurnTimer();
    }
    this.broadcastState();
  }

  // The player has left for good: they chose to leave, or did not reconnect while their Seat was held.
  onLeave(client: Client) {
    const seat = this.seats[this.seatOf(client)];
    seat?.grace?.clear();
    if (!this.game && seat) Object.assign(seat, { status: 'open', name: '', sessionId: undefined });
    else if (seat) Object.assign(seat, { sessionId: undefined, takeover: true });
    if (client.sessionId === this.hostId) this.hostId = this.seats.find((s) => s.sessionId && s.sessionId !== client.sessionId)?.sessionId ?? '';
    this.broadcastState();
  }

  onDispose() {
    usedCodes.delete(this.roomId);
  }

  // Starts a new game for the current Seats and shows it to everyone.
  deal() {
    this.game = createGame({ seatCount: this.seats.length, adventurers: ADVENTURERS }, randomInt(2 ** 31));
    this.startTurn();
    this.broadcastState();
  }

  // Applies a Seat's action and shows the result to everyone; an action that ends the turn starts the next one.
  play(seat: number, action: Action) {
    const result = applyAction(this.game!, seat, action);
    if (!result.ok) return result;
    this.game = result.state;
    if (result.state.activeSeat !== seat || result.state.phase !== 'playing') this.startTurn();
    this.broadcastState();
    return result;
  }

  // A new turn begins. A Seat taken over because its turn timer ran out is handed back (its human is still
  // connected); a Seat whose human is away stays under Takeover.
  startTurn() {
    for (const s of this.seats) if (s.takeover && this.clients.some((c) => c.sessionId === s.sessionId)) s.takeover = false;
    this.startTurnTimer();
  }

  // Runs a callback no sooner than `ms` from now. The room clock counts a timer from its last tick, which a slow AI turn can leave far behind.
  after(callback: () => void, ms: number) {
    return this.clock.setTimeout(callback, ms + Date.now() - this.clock.currentTime);
  }

  // Runs the turn timer for the active Seat when a human is playing it. When it runs out, Takeover plays the turn.
  startTurnTimer() {
    this.turnTimeout?.clear();
    this.turnEndsAt = 0;
    const seat = this.game?.phase === 'playing' ? this.seats[this.game.activeSeat] : undefined;
    if (!this.turnTimer || seat?.status !== 'human' || seat.takeover) return;
    const ms = this.turnTimer * 1000;
    this.turnEndsAt = Date.now() + ms;
    this.turnTimeout = this.after(() => {
      this.turnEndsAt = 0;
      seat.takeover = true;
      this.broadcastState();
    }, ms);
  }

  // Who plays a Seat for the server: an AI Seat's own level, or the Veteran for a Seat under Takeover.
  aiLevel(seat: number): AiLevel | undefined {
    const { status, takeover } = this.seats[seat];
    return isAi(status) ? status : takeover ? 'veteran' : undefined;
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
      seats: this.seats.map((s) => ({ status: s.status, name: s.name, ...(s.takeover && { takeover: true }), ...(s.aiName !== undefined && { aiName: s.aiName }) })),
      you: this.seatOf(client),
      host: this.seats.findIndex((s) => s.sessionId === this.hostId),
      turnTimer: this.turnTimer,
      ...(this.turnEndsAt && { turnMsLeft: Math.max(0, this.turnEndsAt - Date.now()) }),
      game: this.game && toGameView(this.game),
    };
    client.send('state', view);
  }

  broadcastState() {
    for (const client of this.clients) this.sendState(client);
    this.playAi();
  }

  // When the active Seat is an AI or under Takeover, plays one action for it after the pause. A Charm action keeps
  // the turn, so the broadcast that follows schedules the next one.
  playAi() {
    if (this.aiThinking || this.game?.phase !== 'playing' || !this.aiLevel(this.game.activeSeat)) return;
    this.aiThinking = true;
    this.after(() => {
      this.aiThinking = false;
      // Read again after the pause: the Seat may have been handed back, or a Rematch may have dealt a new game.
      if (this.game?.phase !== 'playing') return;
      const seat = this.game.activeSeat;
      const level = this.aiLevel(seat);
      if (!level) return;
      const action = aiAction(level, this.game, seat);
      if (action) this.play(seat, action);
    }, TableRoom.aiPauseMs);
  }
}
