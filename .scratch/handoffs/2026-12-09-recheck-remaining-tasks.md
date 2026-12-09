# Handoff: recheck the remaining tasks (Night Bazaar)

Date: 2026-12-09. Focus for the next session: confirm what is still open and decide what to do about it. No build work is in flight.

## Where things stand

- `main` is at `afa92c8` (v0.12.0), in sync with `origin/main`. On that commit: 178 tests pass, `npm run typecheck` and `npm run build` pass.
- Tickets live in `.scratch/night-bazaar/issues/`. Tickets 01 to 15 and 17 are `done`. Ticket 16 (`16-deploy-to-railway.md`) is `ready-for-human`: it needs the user's Railway account.
- Latest merges: v0.11.0 (discount shown as an icon ribbon) and v0.12.0 (ticket 17, all 78 adventurer portraits, PR https://github.com/KanjTansu/Castle-Combo/pull/4).
- Local repo has two branches: `main` and `claude/pr-15-remaining-tickets-aa22f0` (fully merged through PR #4). All ticket sessions are archived and their local branches and worktrees are deleted.
- Earlier handoffs in this folder cover the history before this point.

## What to recheck

1. **Ticket 16, deploy to Railway.** The only open ticket. Blocked on the user. Ask whether they want to do it now; the `mattpocock-skills:wizard` skill fits the parts only they can do.
2. **Portraits not checked one by one.** The six discount cards (`moonlit-03`, `moonlit-21`, `moonlit-36`, `daylight-13`, `daylight-22`, `daylight-35`) were checked at zoom. The other 72 were seen only in the gallery overview. Check each for the cost coin or Suit badge covering a face, hand or prop. Run the `client-dev` entry in `.claude/launch.json`, then open `/?gallery` (all cards, normal and mini) and `/?preview=5` (a table).
3. **Known issues with no ticket yet.** Each needs a decision from the user: write a ticket, or accept it.
   - A host who drops blocks Rematch for up to 10 minutes.
   - Balance values are not tuned. Ticket 14 built the simulation; nobody has acted on its report.
   - AI player names are cut off in the opponent panel.
   - The layout breaks below 1024px wide.
4. **Leftovers the user has not asked to remove.** Do not delete without a yes.
   - Remote branches: `origin/claude/engine-02-03-04-7e53c8`, `origin/claude/engine-05-06-07-e185e2`, `origin/claude/waiting-room-09-1adbaf`, `origin/claude/portraits-17-c01c18`, `origin/claude/pr-15-remaining-tickets-aa22f0`. `portraits-17-c01c18` holds two unmerged commits, tip `7ababba` (an older portrait attempt, replaced by PR #4).
   - One old session (tickets 05 to 07) could not be archived: the app reported it as an unknown session.

## Rules that caught us out

- Every commit goes through `commit-kanj`, which runs `fable:fable-judge` first. The version bump happens on `main` only. For PR #4 the bump was made on the branch before the PR, against `instruction.md` section 7; the user was told. Do not repeat it.
- Shared docs (`GLOSSARY.md`, spec, ADRs) change on `main` only.
- Ticket 15 was built by another contributor. Never start a session for it.
- Pushing, opening PRs, deleting branches and archiving sessions each need the user's yes.
- Chat with the user in Thai. Project files stay in English, except Thai UI text in `packages/client/src/th.ts`.

## Suggested skills

- `commit-kanj` for any commit.
- `fable:fable-judge` to verify work before calling it done.
- `mattpocock-skills:grilling` before turning a known issue into a ticket (`instruction.md` section 3).
- `mattpocock-skills:wizard` for the Railway steps in ticket 16.
- `mattpocock-skills:domain-modeling` if a decision changes `GLOSSARY.md` or needs an ADR.
