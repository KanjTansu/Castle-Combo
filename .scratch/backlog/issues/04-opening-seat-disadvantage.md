# The Seat that opens the Rounds loses far more often

Status: done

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

## Result (2026-12-11)

Both. Moonfall (the rules): it always flips the Moon just before the opening Seat's turn, so that Seat spends 3.4 Charms per game on moving the Moon against 2.6-2.7 for the others, and a Charm is a point. Blocking (the Veteran): with `BLOCK_WEIGHT = 0` the gap shrinks, and with Moonfall off too every Seat is at 98-102.

Fix, chosen by the user: the opening Seat starts with 1 Charm more (`OPENING_SEAT_CHARMS` in `packages/engine/src/data/rules.ts`). Win index by place in turn order, 3,360 games per cell:

| Version | Seed | 2 Seats | 3 Seats | 4 Seats |
|---|---|---|---|---|
| v0.28.0 | 1 | 86/114 | 81/105/115 | 69/104/114/116 |
| v0.28.0 | 2 | 87/113 | 74/111/115 | 72/106/110/114 |
| Opening Seat +1 Charm | 1 | 96/105 | 93/103/105 | 87/98/107/109 |
| Opening Seat +1 Charm | 2 | 94/107 | 88/106/106 | 83/102/103/113 |
| +1 Charm, `BLOCK_WEIGHT = 0` | 1 | 102/99 | 105/99/96 | 103/98/101/100 |

Rejected: +2 Charms (94-105 for the opening Seat with blocking, but 120 at 4 Seats without it, so it compensates for the bot, not the rules) and rotating the opening Seat (91-101, but it changes turn order, and at 2 Seats gives a Seat two turns in a row). What is left of the gap is the Veteran's blocking.

Card balance after the fix: no adventurer is outside 76-132 at 4 Seats on both seeds. Outside on one: moonlit-06 (77.5 / 75.8) and daylight-14 (128.4 / 133.0). Seed 1 is in `.scratch/balance-dashboard-v5.html`.
