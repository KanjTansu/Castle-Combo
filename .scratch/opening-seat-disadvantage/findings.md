# Why the opening Seat wins less than its fair share

Measured 2026-12-11 on v0.31.0 (`origin/main` at `71153cb`). Investigation only: no rule, balance value or AI code was changed.

## Finding

The gap comes from the Veteran AI's blocking rule in `packages/engine/src/ai.ts`, not from the game rules.

A Veteran blocks when its best placement still leaves it behind "the leading Seat", and the leading Seat is the one with the highest projected score **right now**. Inside a Round the Seats have not placed the same number of adventurers: when the Seat in place k of turn order plays, every Seat before it has one more adventurer (worth about 7.6 points). So:

- the opening Seat looks like the leader to every other Seat in every Round, and is named leader about 11 times per game at 4 Seats against 1.3 times for the last Seat;
- the later a Seat plays, the more often it counts as trailing (6.7 of 9 turns for the last Seat, 1.9 for the opening Seat), so the later Seats are the ones that block;
- the opening Seat loses a wanted adventurer to a block 1.34 times per game, the last Seat 0.22 times.

The cost falls on going first and the gain on going last: win share rises step by step with the place in turn order.

## Evidence

Veteran against Veteran unless stated. Seeds 1..N, opening Seat = `firstSeat`. ± is 1 standard error; double it for a 95% margin. A shared win counts as 1/winners.

Win share (%) by place in turn order (place 1 = opening Seat):

| Table | Games | Fair | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|---|
| 4 Seats, engine Veteran (weight 0.25) | 2,000 | 25.0 | 21.2±0.9 | 24.3±1.0 | 25.6±1.0 | 29.0±1.0 | |
| 4 Seats, blocking off (weight 0) | 4,000 | 25.0 | 24.1±0.7 | 26.0±0.7 | 25.9±0.7 | 24.0±0.7 | |
| 4 Seats, blocking weight 1.0 | 2,000 | 25.0 | 20.5±0.9 | 22.4±0.9 | 25.4±1.0 | 31.6±1.0 | |
| 4 Seats, leader judged on equal placements | 2,000 | 25.0 | 24.7±1.0 | 25.8±1.0 | 26.3±1.0 | 23.2±0.9 | |
| 4 Seats, Apprentice against Apprentice | 2,000 | 25.0 | 25.1±1.0 | 24.8±1.0 | 25.1±1.0 | 24.9±1.0 | |
| 5 Seats, engine Veteran | 2,000 | 20.0 | 16.2±0.8 | 18.5±0.9 | 21.4±0.9 | 20.8±0.9 | 23.1±0.9 |
| 5 Seats, blocking off | 2,000 | 20.0 | 20.7±0.9 | 19.8±0.9 | 20.6±0.9 | 19.1±0.9 | 19.8±0.9 |
| 5 Seats, leader judged on equal placements | 2,000 | 20.0 | 19.2±0.9 | 21.2±0.9 | 21.6±0.9 | 19.4±0.9 | 18.6±0.9 |
| 3 Seats, engine Veteran | 2,100 | 33.3 | 30.2±1.0 | 35.2±1.0 | 34.5±1.0 | | |
| 3 Seats, blocking off | 2,100 | 33.3 | 34.0±1.0 | 33.6±1.0 | 32.4±1.0 | | |
| 2 Seats, engine Veteran | 1,000 | 50.0 | 46.4±1.6 | 53.6±1.6 | | | |
| 2 Seats, blocking off | 1,000 | 50.0 | 51.1±1.6 | 48.9±1.6 | | | |

Blocking at 4 Seats, engine Veteran, per game (2,000 games):

| Place in turn order | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Turns counted as trailing (of 9) | 1.93 | 5.21 | 6.24 | 6.71 |
| Turns where blocking changed its own move | 0.33 | 0.72 | 0.76 | 0.77 |
| Times named leader by a trailing Seat | 10.79 | 4.99 | 2.97 | 1.34 |
| Times a block took its best adventurer | 1.34 | 0.62 | 0.40 | 0.22 |
| Final score minus Table mean | -0.67 | -0.11 | +0.14 | +0.64 |

What supports the cause:

- **Remove it, the gap goes.** With blocking off the opening Seat is within the margin of fair at 2, 3, 4 and 5 Seats, and no place in turn order stands out.
- **More of it, more gap.** At weight 1.0 the spread from first to last place grows from 7.8 to 11.1 points of win share.
- **Fix only the leader comparison, the gap goes.** With blocking kept at 0.25 but a Seat that has placed one more adventurer valued before its latest placement, the opening Seat is back at 24.7% (4 Seats) and 19.2% (5 Seats).
- **No blocking AI, no gap.** Apprentice tables are flat at 25%.

Side finding: blocking lowers every Seat's score. Mean score at 4 Seats is 68.1 with the engine Veteran, 69.7 with blocking off and 65.1 at weight 1.0.

## Ruled out

- **The rules treating `firstSeat` differently.** `createGame` and `applyAction` use `firstSeat` only for turn order and the Moonfall schedule. Apprentice tables and Veteran tables without blocking are fair, so nothing in the rules produces the gap.
- **Moonfall count and placement.** Ruled out by the earlier schedule experiments, and consistent with the above.
- **Market access.** With blocking off the opening Seat still opens fewer turns at the Moonlit Stalls (4.0 against 4.4 to 4.5, because the Moon starts at the Daylight Stalls), spends 0.2 to 0.3 more Charms, takes 0.1 more Bottled curses and pays 0.5 less Silver. These differences are real but its score and win share are level, so they are not the cause.
- **Gifts from other Seats' abilities.** About 0.4 Silver per game for every place, no Charms.
- **Last-turn information.** No effect visible once blocking is off.

## Not determined

- Whether human players show the same gap. A human who blocks "whoever is ahead on the score display" makes the same mistake, because the projected score shown mid-Round has the same one-adventurer lead; this was not measured.
- Mixed tables (Veteran with Apprentice) were not run. The mechanism predicts a human or Apprentice in the opening Seat is blocked just as often by any Veteran at the Table.
- Small leftover differences with blocking off (for example place 2 and 3 at 26% against 24% for places 1 and 4 at 4 Seats over 4,000 games) are about 2 standard errors and are not established.
- The "old rules" (v0.30.2) were not re-run here.

## Possible fixes (none implemented)

1. **Judge the leader on equal placements.** In `veteranAction`, value a Seat that has placed more adventurers than the blocker before its latest placement (or add the blocker's own best gain to its side). Keeps blocking as a feature; measured fair at 4 and 5 Seats. Cost: the AI needs each Seat's previous projected score, which the state does not hold today, so either recompute it by removing the last placement or compare `score / placements`. Scores stay about 0.8 lower than with no blocking.
2. **Remove blocking from the Veteran** (`BLOCK_WEIGHT = 0`). Smallest change, measured fair at every Table size, raises scores by about 1.6 points. Cost: the Veteran no longer plays against the leader, which changes its described behavior in `GLOSSARY.md` and the tests in `ai.test.ts`.
3. **Block only at the start of a Round's worth of information**: let a Seat block only Seats that have placed the same number of adventurers as it has (the Seats after it in turn order). Not measured. Cost: the last Seat can never block and the opening Seat can block everyone, which may tip the gap the other way.

A rules change (extra Silver or Charms for the opening Seat) would compensate for an AI artifact and leave human-only Tables tilted toward the opening Seat, so it is not recommended.

## Method

`sim.ts` in this folder plays the games and writes one JSON line per game; `report.ts` prints means by place in turn order; `run.sh` runs chunks in parallel. `sim.ts` holds a copy of `veteranAction` with the block weight and the leader comparison as parameters; `--check 1` asserts that the copy picks the engine Veteran's action (passed on 52 games at 4 Seats and 8 games at 5 Seats).

```
./run.sh base4 1 8 250 --seats 4                  # engine Veteran
./run.sh block0-4 1 8 250 --seats 4 --block 0     # blocking off
./run.sh fair4 1 4 500 --seats 4 --leader fair    # leader judged on equal placements
./run.sh appr4 1 2 1000 --seats 4 --ai apprentice
node report.ts base4 out/base4/*.jsonl            # HITBY=1 ROUNDS=hit,trailing adds breakdowns
```

About 0.3 seconds per 4-Seat game per process. Run `npm install` in a fresh worktree first, or the import resolves to another checkout's engine.
