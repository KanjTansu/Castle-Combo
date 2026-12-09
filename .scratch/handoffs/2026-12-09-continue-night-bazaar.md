# Handoff: continue Night Bazaar

Next session: continue building Night Bazaar (ตลาดราตรี), starting implementation at ticket 01.

## Where things stand

- Design is done and committed (last commit `v0.1.3`, pushed to `origin/main`, https://github.com/KanjTansu/Castle-Combo).
- No code exists yet. The repo holds docs only.
- Pipeline position (see `instruction.md` §2): steps 1–3 are done (`/grill-with-docs`, `/to-spec`, `/to-tickets`). Step 4 (`/implement` with `tdd`) is next.

## Read these first

- `CLAUDE.md` and `instruction.md`: role, pipeline, edit loop, engineering standards, commit rule.
- `GLOSSARY.md`: canonical vocabulary with Thai display names (Adventurer, Guild, Moon, Moonfall, Silver, Charm, the six Suits, Apprentice/Veteran AI, Takeover, Seat, Host, Table, Room code).
- `docs/adr/0001-colyseus-server-authoritative.md`, `docs/adr/0002-original-adventurer-set.md`.
- `.scratch/night-bazaar/spec.md`: the v1 spec (65 user stories, test seams, Docker/Railway deploy).
- `.scratch/night-bazaar/issues/01`–`16`: tickets with blocking edges. Only 01 is unblocked; after it, 02, 03, 04, 09, 15 and 16 can run in parallel. 16 is `ready-for-human` (needs the user's Railway account).
- `.scratch/backlog/issues/`: deferred work (user accounts, English language file).
- `castle_combo_rules_en.pdf`: reference rulebook. The Read tool cannot render it here (no poppler on Windows); extract text with `wsl -d Ubuntu -- pdftotext -layout castle_combo_rules_en.pdf -` from the repo's WSL path.

## Immediate next step

The user types:

```
/implement .scratch/night-bazaar/issues/01-tracer-bullet-hire-and-place-online.md
```

Ticket 01 creates the project skeleton (pure TS rules engine, Colyseus server, React + Vite client, Thai language file and fonts, multi-stage Dockerfile, docker compose). When it adds the first `package.json`, start its version so it continues from the commit headers (the next commit after `v0.1.3`), so `commit-kanj` can bump it from then on.

## Conventions and gotchas

- **Chat in Thai**; all files (code, docs, tickets) stay in English. Game UI text is Thai only, from a Thai language file.
- **Skills only the user can start**: `/grill-with-docs`, `/to-spec`, `/to-tickets`, `/implement`, `/implement-spec`, `/grill-me`, `/retro`, `/handoff`. When a step needs one, give the user the exact command and wait.
- **Every commit goes through the repo's `commit-kanj` skill** (`.claude/skills/commit-kanj/`): fable-judge first, `v<x.y.z>` header, ask commit vs. commit-and-push. Versions so far live only in commit headers (no manifest yet).
- **Docker**: use Docker in WSL Ubuntu, not Docker Desktop: `wsl -d Ubuntu --cd /mnt/d/Workspace/LearnNew/CastleCombo -- docker compose up -d`.
- **Git repo uses SHA-256 object format** (the GitHub repo was created that way). Some tools have weaker SHA-256 support.
- **GitHub CLI** is installed at `C:\Program Files\GitHub CLI\gh.exe` and signed in; terminals opened before the install may not have it on PATH. The issue tracker is local markdown in `.scratch/`, not GitHub Issues.
- **Original game content**: the card set must be 78 original adventurers (ADR 0002), not renamed copies of the reference cards.

## Suggested skills

- `tdd`: drive every engine rule test-first through the engine seam (`createGame`, `legalActions`, `applyAction`, `finalScores`).
- `domain-modeling`: when a new term or rule decision appears while implementing, update `GLOSSARY.md` or add an ADR.
- `grilling`: for any edit or balance request (instruction.md §3, step 1).
- `commit-kanj`: to finish each ticket.
- `diagnosing-bugs`: when a rule or server behavior misbehaves.
