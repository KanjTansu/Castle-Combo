# Handoff: review the ticket 15 PR, then the remaining tickets

Next session: (1) review the external contributor's pull request for ticket 15, (2) run the remaining Night Bazaar tickets in parallel sessions.

## Where things stand

- `main` is at `2fada07 v0.5.0`, pushed. Full suite 57/57, `tsc` and `npm run build` clean. Tickets 01–07 and 09 are merged.
- Parallel-session rules are in `instruction.md` §7. Read them first; this session followed them for every merge.
- Earlier handoff (project setup, conventions, gotchas): `.scratch/handoffs/2026-12-09-continue-night-bazaar.md`. Everything under its "Conventions and gotchas" still applies.

## Task 1: review PR #3 (ticket 15)

- PR: https://github.com/KanjTansu/Castle-Combo/pull/3, branch `ticket-15-visual-theme-and-layout`, opened by an outside contributor (not an agent session). 36 files, +3728/−91.
- GitHub reports it **CONFLICTING** with `main`. Expected: tickets 05–07 (PR #2) changed `packages/client/src/App.tsx` and `packages/client/src/styles.css` after the contributor branched, and ticket 09 added `WaitingRoom.tsx`.
- Ticket: `.scratch/night-bazaar/issues/15-visual-theme-and-layout.md` (status `ready-for-human`, with an **Assigned** line saying agents don't build it, only review its PR when the user asks).
- The user asked for the review. They have **not** said to merge. Per §7: check the diff against the ticket's acceptance criteria, run its tests and build, report findings, and merge only when the user says so in that session.
- Suggested flow:
  1. `gh pr checkout 3` in a worktree (never in the main checkout) or `git fetch origin ticket-15-visual-theme-and-layout`.
  2. `git merge-tree --write-tree --name-only main origin/ticket-15-visual-theme-and-layout` to list the conflicting files.
  3. Review the diff against the ticket. Also check repo rules: all UI text in `packages/client/src/th.ts` (Thai only), engine stays pure, no debris, no version bump on the branch.
  4. Run `npx vitest run`, `./node_modules/.bin/tsc`, `npm run build` on the branch. Play it in the browser (the `run` skill) since this ticket is visual.
  5. Report to the user. The conflicts are the contributor's to fix unless the user says otherwise. Posting review comments on GitHub is an outward action: ask first.
- After a merge: bump the version on `main` in the merge commit (`commit-kanj`), run the full suite, set ticket 15 status to done.

## Task 2: remaining tickets

Status by ticket (blocking edges are in each ticket file under `.scratch/night-bazaar/issues/`):

| Ticket | Blocked by | State |
| --- | --- | --- |
| 08 placement preview and projected scores | 06, 07 | unblocked |
| 10 AI Apprentice and Veteran | 06, 07, 09 | unblocked |
| 12 rematch | 07, 09 | unblocked |
| 13 full adventurer set | 06, 07 | unblocked |
| 11 turn timer and Takeover | 10 | waits for 10 |
| 14 balance simulation | 10, 13 | waits for 10 and 13 |
| 15 visual theme and layout | 01 | external, see Task 1 |
| 16 deploy to Railway | 01 | `ready-for-human`: needs the user's own Railway account |

- Before splitting, list the files each ticket touches (§7 "Check file overlap"). Tickets sharing engine types, `packages/engine/src/data/*`, `th.ts`, `GLOSSARY.md` or the spec go in one session, one after another. 08 and 13 both likely touch engine data and scoring; 10 and 12 both touch `TableRoom.ts`. Check before assuming.
- Ticket 15 will also touch `App.tsx` and `styles.css`. Starting client-heavy tickets (08, 12) before PR #3 lands makes more conflicts for the contributor. Ask the user which order they want.
- Start sessions only when the user asks. Never start one for ticket 15.

## Open loose ends

- **Doc decisions from PR #2 not yet recorded.** They need to go into `.scratch/night-bazaar/spec.md` / `GLOSSARY.md` on `main` (via `domain-modeling`, then `commit-kanj`) once the user confirms them:
  1. The Moonfall counter includes the current turn.
  2. "per" counts for neighbor and opponent gains use the hiring player's Guild.
  3. The tie-break Silver is all Silver at game end, before Vial storage.
  4. "per" scoring counts the scoring adventurer itself; the cross counts it once.
- **Finished session not archived yet**: the engine-05-06-07 session (`local_0cfd8b0c-f6a9-4edd-bbb6-283238f2c3a3`). Archive only on the user's yes.
- **Stale merged branches** still exist locally and on `origin`: `claude/engine-02-03-04-7e53c8`, `claude/engine-05-06-07-e185e2`, `claude/waiting-room-09-1adbaf`. Delete only if the user asks.

## Gotchas learned this session

- Root `vitest.config.ts` excludes `.claude/**`; without that, worktree test copies run from `main` and clash on port 2568.
- Commit messages: write to a file (UTF-8, no BOM) and `git commit -F <file>`. A PowerShell here-string after `-F -` becomes a pathspec and fails during a merge.
- Verify a branch inside its worktree with `Push-Location`/`Pop-Location`; a bare `cd` moves the session.
- Merge flow on `main`: `git merge --no-ff --no-commit <branch>` → vitest, tsc, build, debris grep → `commit-kanj` (bumps `package.json`, currently `0.5.0`) → push → `gh pr view N --json state`.
- `archive_session` may need a retry with the exact hook-provided input. Archiving may leave the worktree; the app can reuse old worktree folder names for new branches.

## Suggested skills

- `code-review` (or `mattpocock-skills:code-review`) on PR #3.
- `run` to launch and play the client for the visual review.
- `fable:fable-judge` and `commit-kanj` for every commit and merge.
- `mattpocock-skills:domain-modeling` to record the four PR #2 decisions.
- `mattpocock-skills:tdd` inside any ticket session; the user starts ticket work with `/implement <ticket path>`.
