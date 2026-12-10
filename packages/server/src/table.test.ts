import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { boot, type ColyseusTestServer } from '@colyseus/testing';
import type { Room } from '@colyseus/sdk';
import { ADVENTURERS, legalActions, needsNeighbor, type GameState } from '@night-bazaar/engine';
import { createServer } from './app.ts';
import { TableRoom } from './TableRoom.ts';
import { AI_NAME_COUNT, type TableView } from './view.ts';

const AI_PAUSE_MS = 80;
const GRACE_MS = 250;
let colyseus: ColyseusTestServer;
beforeAll(async () => {
  TableRoom.aiPauseMs = AI_PAUSE_MS;
  TableRoom.disconnectGraceMs = GRACE_MS;
  colyseus = await boot(createServer());
});
afterAll(() => colyseus.shutdown());

// Resolves with the next 'state' message that matches the predicate.
const nextState = (room: Room, until: (v: TableView) => boolean = () => true) =>
  new Promise<TableView>((resolve) => {
    const off = room.onMessage('state', (view: TableView) => {
      if (until(view)) {
        off();
        resolve(view);
      }
    });
  });

async function openTable() {
  const host = await colyseus.sdk.create('table', { name: 'Ann' });
  const hostStarted = nextState(host, (v) => v.game !== null);
  host.send('sync');
  const guest = await colyseus.sdk.joinById(host.roomId, { name: 'Bee' });
  const guestStarted = nextState(guest, (v) => v.game !== null);
  guest.send('sync');
  await nextState(host, (v) => v.seats[1].status === 'human');
  host.send('start');
  return { host, guest, hostView: await hostStarted, guestView: await guestStarted };
}

describe('Table room', () => {
  it('starts the game with the filled Seats in Seat order when the host starts', async () => {
    const { host, guest, hostView, guestView } = await openTable();
    expect(host.roomId).toMatch(/^[A-Z0-9]{6}$/);
    expect(hostView.seats.map((s) => s.name)).toEqual(['Ann', 'Bee']);
    expect(hostView.you).toBe(0);
    expect(guestView.you).toBe(1);
    expect(hostView.game!.markets.daylight.faceUp).toHaveLength(3);
    await host.leave();
    await guest.leave();
  });

  it('applies a legal hire from the active seat and updates both players', async () => {
    const { host, guest, hostView } = await openTable();
    const game = hostView.game!;
    const active = game.activeSeat === 0 ? host : guest;
    // A card whose ability names a neighbor needs a neighbor choice; pick one that does not.
    const adventurerId = game.markets.daylight.faceUp.find((id) => !needsNeighbor(ADVENTURERS.find((a) => a.id === id)!))!;

    const updated = nextState(host, (v) => v.game!.activeSeat !== game.activeSeat);
    active.send('action', { type: 'hire', adventurerId, row: 0, col: 2 });
    const view = await updated;

    expect(view.game!.seats[game.activeSeat].guild).toEqual([{ adventurerId, row: 0, col: 2 }]);
    await host.leave();
    await guest.leave();
  });

  it('rejects an action from the wrong seat or one not in legalActions', async () => {
    const { host, guest, hostView } = await openTable();
    const game = hostView.game!;
    const [active, waiting] = game.activeSeat === 0 ? [host, guest] : [guest, host];
    const adventurerId = game.markets.daylight.faceUp[0];

    const wrongSeat = new Promise((resolve) => waiting.onMessage('rejected', resolve));
    waiting.send('action', { type: 'hire', adventurerId, row: 0, col: 0 });
    expect(await wrongSeat).toEqual({ error: 'illegal-action' });

    const illegal = new Promise((resolve) => active.onMessage('rejected', resolve));
    active.send('action', { type: 'hire', adventurerId: game.markets.moonlit.faceUp[0], row: 0, col: 0 });
    expect(await illegal).toEqual({ error: 'illegal-action' });

    const garbage = new Promise((resolve) => active.onMessage('rejected', resolve));
    active.send('action', null);
    expect(await garbage).toEqual({ error: 'illegal-action' });
    await host.leave();
    await guest.leave();
  });

  it("never sends deck order, the seed or later Rounds' Moonfalls to clients", async () => {
    const { host, guest, hostView } = await openTable();
    const room = colyseus.getRoomById(host.roomId) as unknown as { game: { rng: number; markets: Record<string, { deck: string[] }> } };
    const json = JSON.stringify(hostView);
    const hidden = [...room.game.markets.daylight.deck, ...room.game.markets.moonlit.deck];

    expect(hidden.length).toBeGreaterThan(0);
    for (const id of hidden) expect(json).not.toContain(`"${id}"`);
    expect(json).not.toMatch(/"rng"|"seed"|"deck"|"moonfallSchedule"/);
    expect(hostView.game).toHaveProperty('moonfallAfter');
    expect(json).not.toContain(String(room.game.rng));
    await host.leave();
    await guest.leave();
  });

  it('opens a waiting room with 5 Seats, the creator as host and the timer off', async () => {
    const host = await colyseus.sdk.create('table', { name: 'Ann' });
    const view = nextState(host);
    host.send('sync');
    expect(await view).toEqual({
      roomCode: host.roomId,
      seats: [
        { status: 'human', name: 'Ann' },
        ...Array.from({ length: 4 }, () => ({ status: 'open', name: '' })),
      ],
      you: 0,
      host: 0,
      turnTimer: 0,
      game: null,
    });
    await host.leave();
  });

  it('shows host settings live to everyone and refuses them from other players', async () => {
    const host = await colyseus.sdk.create('table', { name: 'Ann' });
    const guest = await colyseus.sdk.joinById(host.roomId, { name: 'Bee' });
    const seen = nextState(guest, (v) => v.turnTimer === 120 && v.seats[2].status === 'closed');
    host.send('setSeat', { seat: 2, status: 'closed' });
    host.send('setTurnTimer', { seconds: 120 });
    const view = await seen;
    expect(view.you).toBe(1);
    expect(view.seats.map((s) => s.status)).toEqual(['human', 'human', 'closed', 'open', 'open']);

    for (const [type, message] of [
      ['setTurnTimer', { seconds: 60 }],
      ['setSeat', { seat: 3, status: 'closed' }],
      ['start', undefined],
    ] as const) {
      const rejected = new Promise((resolve) => guest.onMessage('rejected', resolve));
      guest.send(type, message);
      expect(await rejected).toEqual({ error: 'not-host' });
    }
    for (const [type, message] of [
      ['setTurnTimer', { seconds: 30 }],
      ['setSeat', { seat: 1, status: 'closed' }],
      ['setSeat', { seat: 7, status: 'closed' }],
      ['setSeat', { seat: '__proto__', status: 'closed' }],
    ] as const) {
      const rejected = new Promise((resolve) => host.onMessage('rejected', resolve));
      host.send(type, message);
      expect(await rejected).toEqual({ error: 'illegal-setting' });
    }
    await host.leave();
    await guest.leave();
  });

  it('starts only with 2 or more filled Seats', async () => {
    const host = await colyseus.sdk.create('table', { name: 'Ann' });
    const rejected = new Promise((resolve) => host.onMessage('rejected', resolve));
    host.send('start');
    expect(await rejected).toEqual({ error: 'not-enough-seats' });
    await host.leave();
  });

  it('frees the Seat of a player who leaves and passes host to the next player', async () => {
    const host = await colyseus.sdk.create('table', { name: 'Ann' });
    const guest = await colyseus.sdk.joinById(host.roomId, { name: 'Bee' });
    const third = await colyseus.sdk.joinById(host.roomId, { name: 'Cat' });

    const freed = nextState(host, (v) => v.seats[1].status === 'open');
    await guest.leave();
    expect((await freed).seats.map((s) => s.name)).toEqual(['Ann', '', 'Cat', '', '']);

    const handedOver = nextState(third, (v) => v.seats[0].status === 'open');
    await host.leave();
    expect((await handedOver).host).toBe(2);
    await third.leave();
  });

  it('refuses to join a missing, full or started Table', async () => {
    await expect(colyseus.sdk.joinById('NOPE00', { name: 'Bee' })).rejects.toThrow(/not found/);

    const host = await colyseus.sdk.create('table', { name: 'Ann' });
    for (const seat of [1, 2, 3, 4]) host.send('setSeat', { seat, status: 'closed' });
    await nextState(host, (v) => v.seats[4].status === 'closed');
    await expect(colyseus.sdk.joinById(host.roomId, { name: 'Bee' })).rejects.toThrow('table-full');
    await host.leave();

    const { host: started, guest } = await openTable();
    await expect(colyseus.sdk.joinById(started.roomId, { name: 'Cat' })).rejects.toThrow('table-started');
    await started.leave();
    await guest.leave();
  });

  it('lets the host put an Apprentice or Veteran AI in an empty Seat, which joining players then skip', async () => {
    const host = await colyseus.sdk.create('table', { name: 'Ann' });
    host.send('setSeat', { seat: 1, status: 'veteran' });
    host.send('setSeat', { seat: 2, status: 'apprentice' });
    await nextState(host, (v) => v.seats[2].status === 'apprentice');
    const guest = await colyseus.sdk.joinById(host.roomId, { name: 'Bee' });
    const seen = nextState(guest);
    guest.send('sync');
    const view = await seen;
    expect(view.seats.map((s) => s.status)).toEqual(['human', 'veteran', 'apprentice', 'human', 'open']);
    expect(view.you).toBe(3);

    const rejected = new Promise((resolve) => host.onMessage('rejected', resolve));
    host.send('setSeat', { seat: 3, status: 'veteran' });
    expect(await rejected).toEqual({ error: 'illegal-setting' });
    await host.leave();
    await guest.leave();
  });

  it('gives each AI Seat its own default name, which the host can replace', async () => {
    const host = await colyseus.sdk.create('table', { name: 'Ann' });
    for (const seat of [1, 2, 3, 4]) host.send('setSeat', { seat, status: 'veteran' });
    const named = await nextState(host, (v) => v.seats[4].status === 'veteran');
    const numbers = named.seats.slice(1).map((s) => s.aiName);
    expect(new Set(numbers).size).toBe(4);
    for (const n of numbers) expect(n).toBeLessThan(AI_NAME_COUNT);
    expect(named.seats[0].aiName).toBeUndefined();

    // changing the level keeps the name; emptying the Seat drops it
    host.send('setSeat', { seat: 1, status: 'apprentice' });
    host.send('setSeat', { seat: 2, status: 'open' });
    host.send('setName', { seat: 3, name: '  Rex  ' });
    const view = await nextState(host, (v) => v.seats[3].name === 'Rex');
    expect(view.seats[1].aiName).toBe(numbers[0]);
    expect(view.seats[2]).toEqual({ status: 'open', name: '' });

    for (const message of [{ seat: 0, name: 'Zed' }, { seat: 2, name: 'Zed' }, { seat: 3, name: '   ' }, { seat: 9, name: 'Zed' }]) {
      const rejected = new Promise((resolve) => host.onMessage('rejected', resolve));
      host.send('setName', message);
      expect(await rejected).toEqual({ error: 'illegal-setting' });
    }
    await host.leave();
  });

  it('plays AI Seats by itself, each action after a short pause, through to the final scores', async () => {
    const host = await colyseus.sdk.create('table', { name: 'Ann' });
    host.send('setSeat', { seat: 1, status: 'veteran' });
    host.send('setSeat', { seat: 3, status: 'apprentice' });
    await nextState(host, (v) => v.seats[3].status === 'apprentice');
    const room = colyseus.getRoomById(host.roomId) as unknown as { game: GameState };

    // Every state the host sees, with its arrival time; the host plays its first legal action whenever it is active.
    const seen: { at: number; view: TableView }[] = [];
    const ended = new Promise<TableView>((resolve) =>
      host.onMessage('state', (view: TableView) => {
        seen.push({ at: Date.now(), view });
        if (view.game?.phase === 'ended') resolve(view);
        else if (view.game?.activeSeat === 0 && legalActions(room.game, 0).length > 0) host.send('action', legalActions(room.game, 0)[0]);
      }),
    );
    host.send('start');
    const final = await ended;

    expect(final.seats.map((s) => s.status)).toEqual(['human', 'veteran', 'apprentice']);
    expect(final.game!.seats.map((s) => s.guild.length)).toEqual([9, 9, 9]);
    // An AI action never arrives sooner than the pause after the state it answers.
    const games = seen.filter((s) => s.view.game);
    const aiGaps = games.slice(1).flatMap((s, i) => (games[i].view.game!.activeSeat !== 0 ? [s.at - games[i].at] : []));
    expect(aiGaps.length).toBeGreaterThanOrEqual(18);
    expect(Math.min(...aiGaps)).toBeGreaterThanOrEqual(AI_PAUSE_MS - 15);
    await host.leave();
  }, 20_000);

  it("starts a fresh game with the same Seats, AI levels and timer on the host's Rematch, for everyone at the Table", async () => {
    const host = await colyseus.sdk.create('table', { name: 'Ann' });
    const guest = await colyseus.sdk.joinById(host.roomId, { name: 'Bee' });
    host.send('setSeat', { seat: 3, status: 'veteran' });
    host.send('setTurnTimer', { seconds: 120 });
    await nextState(host, (v) => v.turnTimer === 120 && v.seats[3].status === 'veteran');
    const room = colyseus.getRoomById(host.roomId) as unknown as { game: GameState };
    const rejection = (client: Room) => new Promise((resolve) => client.onMessage('rejected', resolve));

    // Each human plays its first legal action whenever it is active.
    [host, guest].forEach((client, seat) =>
      client.onMessage('state', (view: TableView) => {
        if (view.game?.phase === 'playing' && view.game.activeSeat === seat) client.send('action', legalActions(room.game, seat)[0]);
      }),
    );
    const early = rejection(host);
    const [hostEnded, guestEnded] = [host, guest].map((c) => nextState(c, (v) => v.game?.phase === 'ended'));
    host.send('start');
    host.send('rematch');
    expect(await early).toEqual({ error: 'illegal-setting' });
    await Promise.all([hostEnded, guestEnded]);

    const notHost = rejection(guest);
    guest.send('rematch');
    expect(await notHost).toEqual({ error: 'not-host' });

    const fresh = [host, guest].map((c) => nextState(c, (v) => v.game?.phase === 'playing'));
    host.send('rematch');
    const [hostView, guestView] = await Promise.all(fresh);
    expect(hostView.seats).toEqual([
      { status: 'human', name: 'Ann' },
      { status: 'human', name: 'Bee' },
      { status: 'veteran', name: '', aiName: expect.any(Number) },
    ]);
    expect([hostView.turnTimer, hostView.you, guestView.you, guestView.host]).toEqual([120, 0, 1, 0]);
    expect(guestView.game!.seats.map((s) => [s.guild.length, s.silver, s.charms])).toContainEqual([0, 15, 2]);
    expect(guestView.game!.seats.reduce((n, s) => n + s.guild.length, 0)).toBeLessThanOrEqual(1);
    await host.leave();
    await guest.leave();
  }, 20_000);

  it('leaves behind a human who has left the Table when the host starts a Rematch', async () => {
    const host = await colyseus.sdk.create('table', { name: 'Ann' });
    const guest = await colyseus.sdk.joinById(host.roomId, { name: 'Bee' });
    host.send('setSeat', { seat: 2, status: 'apprentice' });
    await nextState(host, (v) => v.seats[2].status === 'apprentice');
    const room = colyseus.getRoomById(host.roomId) as unknown as { game: GameState };
    [host, guest].forEach((client, seat) =>
      client.onMessage('state', (view: TableView) => {
        if (view.game?.phase === 'playing' && view.game.activeSeat === seat) client.send('action', legalActions(room.game, seat)[0]);
      }),
    );
    const ended = nextState(host, (v) => v.game?.phase === 'ended');
    host.send('start');
    await ended;
    await guest.leave();

    const fresh = nextState(host, (v) => v.game?.phase === 'playing' && v.seats.length === 2);
    host.send('rematch');
    expect((await fresh).seats.map((s) => s.status)).toEqual(['human', 'apprentice']);
    await host.leave();
  }, 20_000);

  it('hands a Seat to the Veteran AI for one turn when its turn timer runs out, then hands it back', async () => {
    const host = await colyseus.sdk.create('table', { name: 'Ann' });
    const guest = await colyseus.sdk.joinById(host.roomId, { name: 'Bee' });
    // a 0.4-second turn timer, set on the server so the test does not wait a minute
    (colyseus.getRoomById(host.roomId) as unknown as { turnTimer: number }).turnTimer = 0.4;
    const started = nextState(host, (v) => v.game !== null);
    const startedAt = Date.now();
    host.send('start');
    const first = await started;
    const seat = first.game!.activeSeat;
    const slow = seat === 0 ? host : guest;
    expect(first.turnMsLeft).toBeGreaterThan(200);
    expect(first.turnMsLeft).toBeLessThanOrEqual(400);

    // nobody acts: the Seat goes under Takeover when the timer runs out, not before
    const taken = await nextState(host, (v) => v.seats[seat].takeover === true);
    expect(Date.now() - startedAt).toBeGreaterThanOrEqual(380);
    expect(taken.game!.activeSeat).toBe(seat);
    expect(taken.turnMsLeft).toBeUndefined();

    // the AI is playing this turn: the timed-out player's own action is refused
    const refused = new Promise((resolve) => slow.onMessage('rejected', resolve));
    const played = nextState(host, (v) => v.game!.activeSeat !== seat);
    slow.send('action', { type: 'bottle', adventurerId: taken.game!.markets[taken.game!.moon].faceUp[0], row: 0, col: 0 });
    expect(await refused).toEqual({ error: 'illegal-action' });

    const next = await played;
    expect(next.game!.seats[seat].guild).toHaveLength(1);
    expect(next.seats.map((s) => s.takeover)).toEqual([undefined, undefined]);
    expect(next.turnMsLeft).toBeGreaterThan(200);
    await host.leave();
    await guest.leave();
  });

  it('starts Takeover after the disconnect grace and hands the Seat back when the player reconnects', async () => {
    const { host, guest, hostView } = await openTable();
    const seat = hostView.game!.activeSeat;
    const [gone, stays] = seat === 0 ? [host, guest] : [guest, host];
    const room = colyseus.getRoomById(host.roomId) as unknown as { game: GameState };
    const token = gone.reconnectionToken;

    const taken = nextState(stays, (v) => v.seats[seat].takeover === true);
    const aiPlayed = nextState(stays, (v) => v.game!.activeSeat !== seat);
    const droppedAt = Date.now();
    gone.reconnection.enabled = false;
    await gone.leave(false);
    await taken;
    expect(Date.now() - droppedAt).toBeGreaterThanOrEqual(GRACE_MS - 20);
    const after = await aiPlayed;
    expect(after.game!.seats[seat].guild).toHaveLength(1);
    expect(after.seats[seat]).toEqual({ status: 'human', name: seat === 0 ? 'Ann' : 'Bee', takeover: true });

    const back = await colyseus.sdk.reconnect(token);
    const handedBack = nextState(back, (v) => !v.seats[seat].takeover);
    back.send('sync');
    expect((await handedBack).you).toBe(seat);

    // the returned player plays their own next turn
    const theirTurn = nextState(back, (v) => v.game!.activeSeat === seat);
    stays.send('action', legalActions(room.game, 1 - seat)[0]);
    await theirTurn;
    const own = nextState(back, (v) => v.game!.seats[seat].guild.length === 2);
    back.send('action', legalActions(room.game, seat)[0]);
    expect((await own).seats[seat].takeover).toBeUndefined();
    await stays.leave();
    await back.leave();
  });

  it('keeps no Takeover for a player who reconnects within the disconnect grace', async () => {
    const { host, guest, hostView } = await openTable();
    const seat = hostView.game!.activeSeat;
    const [gone, stays] = seat === 0 ? [host, guest] : [guest, host];
    const seen: TableView[] = [];
    stays.onMessage('state', (v: TableView) => seen.push(v));
    const token = gone.reconnectionToken;
    gone.reconnection.enabled = false;
    await gone.leave(false);
    const back = await colyseus.sdk.reconnect(token);
    await new Promise((resolve) => setTimeout(resolve, GRACE_MS + AI_PAUSE_MS * 2));

    expect(seen.some((v) => v.seats[seat].takeover)).toBe(false);
    const room = colyseus.getRoomById(host.roomId) as unknown as { game: GameState };
    expect(room.game.seats[seat].guild).toHaveLength(0);
    await stays.leave();
    await back.leave();
  });

  it('plays a disconnected Seat to the end of the game and keeps it, under Takeover, in a Rematch', async () => {
    const { host, guest } = await openTable();
    const room = colyseus.getRoomById(host.roomId) as unknown as { game: GameState };
    const ended = nextState(host, (v) => v.game?.phase === 'ended');
    host.onMessage('state', (view: TableView) => {
      if (view.game?.phase === 'playing' && view.game.activeSeat === 0) host.send('action', legalActions(room.game, 0)[0]);
    });
    guest.reconnection.enabled = false;
    await guest.leave(false);
    host.send('sync');
    const final = await ended;
    expect(final.game!.seats.map((s) => s.guild.length)).toEqual([9, 9]);

    const fresh = nextState(host, (v) => v.game?.phase === 'playing');
    host.send('rematch');
    expect((await fresh).seats).toEqual([
      { status: 'human', name: 'Ann' },
      { status: 'human', name: 'Bee', takeover: true },
    ]);
    await host.leave();
  }, 20_000);
});
