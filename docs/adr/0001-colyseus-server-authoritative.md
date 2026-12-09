# Server-authoritative play with Colyseus

Night Bazaar is played online with AI seats chosen by the host, so we run every table in a Colyseus room on a Node server that owns the game state and runs the pure TypeScript rules engine. The server keeps the deck order hidden and rejects illegal moves, and it runs AI seats and disconnect takeovers in the same process.

## Considered Options

- **boardgame.io**: closest fit for turn-based games with built-in bots, rejected because development has slowed since 2022.
- **Peer-to-peer with the host's browser as referee**: no server cost, rejected because the table dies when the host leaves and the host can see deck order.
- **PartyKit / Durable Objects, Supabase Realtime**: viable, rejected because rooms, reconnects and state sync would be hand-built.
