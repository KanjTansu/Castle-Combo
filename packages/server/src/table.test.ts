import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { boot, type ColyseusTestServer } from '@colyseus/testing';
import type { Room } from '@colyseus/sdk';
import { createServer } from './app.ts';
import type { TableView } from './view.ts';

let colyseus: ColyseusTestServer;
beforeAll(async () => {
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
  return { host, guest, hostView: await hostStarted, guestView: await guestStarted };
}

describe('Table room', () => {
  it('opens a Table under a 6-character Room code that a second player joins to start the game', async () => {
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
    const adventurerId = game.markets.daylight.faceUp[0];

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

  it('never sends deck order or the seed to clients', async () => {
    const { host, guest, hostView } = await openTable();
    const room = colyseus.getRoomById(host.roomId) as unknown as { game: { rng: number; markets: Record<string, { deck: string[] }> } };
    const json = JSON.stringify(hostView);
    const hidden = [...room.game.markets.daylight.deck, ...room.game.markets.moonlit.deck];

    expect(hidden.length).toBeGreaterThan(0);
    for (const id of hidden) expect(json).not.toContain(`"${id}"`);
    expect(json).not.toMatch(/"rng"|"seed"|"deck"/);
    expect(json).not.toContain(String(room.game.rng));
    await host.leave();
    await guest.leave();
  });
});
