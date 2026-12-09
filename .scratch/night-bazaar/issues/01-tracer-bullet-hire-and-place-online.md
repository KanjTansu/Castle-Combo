# 01: Tracer bullet: hire and place at an online Table

**What to build:** Two players open the site, one creates a Table and shares the Room code, the other joins with the code and a display name. They take turns hiring an adventurer from the Open market (no cost yet) and placing it in their Guild, and both screens update live. This sets up the whole stack: the pure rules engine, the Colyseus server that referees every move, the React client, Thai text from the Thai language file with the Thai fonts, and a multi-stage Dockerfile so the whole game runs from one Docker image.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Engine exposes createGame, legalActions, applyAction and finalScores (finalScores may return zeros for now), tested with Vitest using a fixed seed
- [x] A Table can be created and joined by Room code; two seats alternate turns hiring from the Open market and placing in their Guild
- [x] The server rejects an action from the wrong seat or an action not in legalActions
- [x] The state sent to clients does not contain deck order or the seed (server test)
- [x] Every UI string comes from the Thai language file; body text uses Noto Sans Thai and headings use Mitr
- [x] `docker compose up` (Docker in WSL Ubuntu) serves the playable game on localhost from a single image

## Comments

Implemented in v0.2.0. Notes for the tickets that build on it:

- Layout: npm workspaces `packages/engine` (pure rules), `packages/server` (Colyseus room `table`), `packages/client` (React + Vite). Node runs the TypeScript sources directly (type stripping), so only the client has a build step.
- Engine seam: `createGame`, `legalActions`, `applyAction` (returns `{ ok, state }` or `{ ok: false, error }`), `finalScores`. Tests: `packages/engine/src/engine.test.ts`, `packages/server/src/table.test.ts`.
- Shortcuts left for later tickets (marked `shortcut:` in code): fixed 3×3 Guild coordinates with any empty spot legal (03), refill without reshuffle (04), zero scores (07), 24 placeholder adventurers per market with numbered Thai names (13), a fixed 2-Seat Table that starts when the second player joins (09), a leaving player frees a Seat only before the game starts (11).
- Client protocol: the client sends `sync` after joining and gets `state` (a `TableView`); illegal moves get `rejected`.
- Docker: the image was verified with `docker run -p 8080:2567`; on this machine `docker compose up` could not bind 2567 at that moment because a stale socket from the app's browser pane held the port (WSL mirrored networking).
