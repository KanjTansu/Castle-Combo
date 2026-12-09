import { randomInt } from 'node:crypto';
import { Room, type Client } from '@colyseus/core';
import { ADVENTURERS, applyAction, createGame, type Action, type GameState } from '@night-bazaar/engine';
import { toGameView, type TableView } from './view.ts';

const SEAT_COUNT = 2;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const usedCodes = new Set<string>();

function newRoomCode(): string {
  let code: string;
  do code = Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');
  while (usedCodes.has(code));
  usedCodes.add(code);
  return code;
}

interface Player {
  sessionId: string;
  name: string;
}

export class TableRoom extends Room {
  maxClients = SEAT_COUNT;
  players: Player[] = [];
  game: GameState | null = null;

  messages = {
    sync: (client: Client) => this.sendState(client),
    action: (client: Client, action: unknown) => {
      const seat = this.players.findIndex((p) => p.sessionId === client.sessionId);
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
    this.players.push({ sessionId: client.sessionId, name });
    if (this.players.length === SEAT_COUNT) {
      this.game = createGame({ seatCount: SEAT_COUNT, adventurers: ADVENTURERS }, randomInt(2 ** 31));
      this.lock();
    }
    this.broadcastState();
  }

  onLeave(client: Client) {
    // shortcut: a leaving player only frees their Seat before the game starts, ticket 11 adds Takeover
    if (!this.game) this.players = this.players.filter((p) => p.sessionId !== client.sessionId);
    this.broadcastState();
  }

  onDispose() {
    usedCodes.delete(this.roomId);
  }

  sendState(client: Client) {
    const view: TableView = {
      roomCode: this.roomId,
      seats: this.players.map((p) => ({ name: p.name })),
      you: this.players.findIndex((p) => p.sessionId === client.sessionId),
      game: this.game && toGameView(this.game),
    };
    client.send('state', view);
  }

  broadcastState() {
    for (const client of this.clients) this.sendState(client);
  }
}
