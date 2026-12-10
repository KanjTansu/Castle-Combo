# Handoff: buff cards with low win rate and low hire rate

Date: 2026-12-10. Branch `main`, at commit `84e0b93` (v0.20.0, pushed).

## Goal for the next session

Make the cards that are **both** rarely hired **and** rarely winning worth taking. Keep the change to balance data in `packages/engine/src/data/adventurers.ts`, which holds all balance values per `instruction.md` §5.

## What the previous session did

Commit `84e0b93` contains the full diff (`git show 84e0b93`). In brief:
- The Moon pill arrow is now an SVG.
- moonlit-08 Sets score 4→3.
- Three treasury cards got a bigger capacity or more points.
- Three cards gained `fill 1`.
- Two cards whose Moon target was their own market were fixed (moonlit-27, daylight-39).
- Four cards gained a Moon target (moonlit-14, moonlit-25, daylight-02, daylight-38).
- A new test in `packages/engine/src/data/adventurers.test.ts` requires every Moon target to be the other market, with at least six per market.

## Baseline (run on v0.20.0)

Command: `npm run simulate -- --games 1200 --seats 4 --seed 11`. It takes about 10 minutes, so run it in the background. Neutral win rate is 25%. Noise at 1200 games is roughly ±3%.

**Weak on both columns** (hire rate below 80% and win rate below 19%). This is the target list:

| card | hire rate | win rate | note |
|---|---|---|---|
| daylight-38 | 43.8% | 16.4% | Moon card (target added in v0.20.0) |
| moonlit-19 | 49.1% | 15.7% | |
| daylight-02 | 51.5% | 16.1% | Moon card (target added in v0.20.0) |
| daylight-39 | 56.5% | 16.5% | Moon card (target fixed in v0.20.0) |
| moonlit-14 | 60.2% | 15.9% | Moon card (target added in v0.20.0) |
| moonlit-39 | 68.3% | 16.4% | |
| daylight-17 | 71.4% | 18.0% | |
| moonlit-25 | 75.4% | 16.9% | Moon card (target added in v0.20.0) |
| daylight-31 | 75.4% | 17.5% | |
| moonlit-20 | 75.5% | 17.2% | |
| moonlit-35 | 78.0% | 15.7% | treasury, got fill 1 in v0.20.0 |
| daylight-19 | 78.0% | 16.3% | |
| daylight-03 | 78.1% | 16.8% | |

**Hired often but rarely winning**. This is a second tier, and the user's request may or may not cover it, so ask: moonlit-11 (87.5% / 15.2%), daylight-01 (17.5%), daylight-13 (17.4%), moonlit-02 (16.7%), moonlit-06 (18.0%), daylight-21 (19.0%).

**Strongest, for context. Do not nerf without asking:** daylight-37 39.4%, moonlit-24 38.4%, daylight-14 37.0%, moonlit-33 36.2%, moonlit-16 36.2%.

## Open questions to grill the user on first

`instruction.md` §3 says to grill before editing.
1. Does the scope cover only the 13 cards weak on both columns, or the second tier too?
2. Five of the 13 are Moon cards that scored the same before and after they got a Moon target. This may be a bot blind spot: the AI in `packages/engine/src/` (`aiAction`) may not value moving the Moon. If so, buffing their data could overshoot in human play. Two options:
   - Look at how `aiAction` scores a Moon move first.
   - Buff them anyway.
3. Which kind of buff does the user want: lower cost, more points, or an added ability (fill, Moon, charm)?
4. What is the target band? For example, win rate 20–30%, or hire rate above 80%.

## How to work

- Compare each weak card with others at the same cost and suit. Card shapes (`scoring`, `ability`, `moon`, `cost`) are in `adventurers.ts`, and the terms are in `GLOSSARY.md` (Treasury, Moon, Sets, ...).
- To test variants faster, patch the data in a temporary script and simulate only a few hundred games per variant. Delete the script afterwards. `simulateBalance` / `BalanceReport` are exported from the engine.
- Keep `adventurers.test.ts` green. Add a test only if a rule changes; pure number tweaks need none.
- Finish with `npm run typecheck` and `npm test`. The suite currently has 219 tests, all green.

## Known loose ends (not part of this task)

- `lZEEKa3.png` is an untracked file in the repo root that belongs to the user. Leave it out of commits.
- `package-lock.json` still says version 0.2.0 while `package.json` says 0.20.0. The mismatch predates this work.
- The up-arrow Moon pill was never checked by eye at zoom (`http://localhost:5173/?gallery`).

## Suggested skills

- `mattpocock-skills:grilling`: settle the open questions above with the user first.
- `ponytail:ponytail`: keep the edits to the smallest data change.
- `mattpocock-skills:tdd`: only if a rule or AI change is made, not for number tweaks.
- The user types `/mattpocock-skills:implement` to start the build step (`instruction.md` §1: only the user can start it).
- `commit-kanj` when done. It runs `fable:fable-judge` first, as required.

User preferences: reply in Thai, and write project files in English.
