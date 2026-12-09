# 01: Tracer bullet: hire and place at an online Table

**What to build:** Two players open the site, one creates a Table and shares the Room code, the other joins with the code and a display name. They take turns hiring an adventurer from the Open market (no cost yet) and placing it in their Guild, and both screens update live. This sets up the whole stack: the pure rules engine, the Colyseus server that referees every move, the React client, Thai text from the Thai language file with the Thai fonts, and a multi-stage Dockerfile so the whole game runs from one Docker image.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Engine exposes createGame, legalActions, applyAction and finalScores (finalScores may return zeros for now), tested with Vitest using a fixed seed
- [ ] A Table can be created and joined by Room code; two seats alternate turns hiring from the Open market and placing in their Guild
- [ ] The server rejects an action from the wrong seat or an action not in legalActions
- [ ] The state sent to clients does not contain deck order or the seed (server test)
- [ ] Every UI string comes from the Thai language file; body text uses Noto Sans Thai and headings use Mitr
- [ ] `docker compose up` (Docker in WSL Ubuntu) serves the playable game on localhost from a single image
