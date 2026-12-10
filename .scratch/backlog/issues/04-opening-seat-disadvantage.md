# The Seat that opens the Rounds loses far more often

Status: needs-triage

Found by the balance simulation on 2026-12-10 (`.scratch/balance-dashboard-v2.html`, card data v0.26.0, 10,080 Veteran-vs-Veteran games). It is larger than any single adventurer's imbalance.

Win index by place in turn order (100 = neutral; 1 opens every Round):

| Seats | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| 2 | 83 | 117 | | |
| 3 | 76 | 107 | 118 | |
| 4 | 66 | 99 | 113 | 123 |

## To decide

Is this the rules or the Veteran? The opening Seat always buys first after Moonfall, and a trailing Veteran blocks the leading Seat.

## How to find out

1. Rerun `npm run balance -- --games 3360 --seed 1 --suffix=-noblock` with `BLOCK_WEIGHT = 0` in `packages/engine/src/ai.ts` (a temporary edit: do not commit it). If the gap closes, it is the bot.
2. If it stays, try a rule in a temporary script: the opening Seat rotates each Round, or later Seats start with less Silver.

A fix in the rules needs grilling with the user, then `GLOSSARY.md`, the spec and `tdd` (`instruction.md` §3).
