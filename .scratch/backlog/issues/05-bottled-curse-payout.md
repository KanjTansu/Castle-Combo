# A Bottled curse is close to a lost game

Status: needs-triage

Found by the balance simulation on 2026-12-10 (`.scratch/balance-dashboard-v2.html`, card data v0.26.0, 10,080 Veteran-vs-Veteran games).

Win index by Bottled curses in the final Guild (100 = neutral), with the share of Seats:

| Bottled curses | 0 | 1 | 2 | 3 or more |
|---|---|---|---|---|
| Win index | 119 | 90 | 70 | 42 or less |
| Share of Seats | 48.5% | 39.3% | 7.8% | 4.3% |

A Seat takes 0.73 on average. About two in three are taken although the Seat could have paid for the adventurer, so the Veteran chooses most of them; they are not forced.

## To decide

Is a Bottled curse meant to be a last resort that costs the game, or a real option? If a real option, raise `BOTTLED_SILVER` (6) or `BOTTLED_CHARMS` (2) in `packages/engine/src/data/rules.ts` and rerun `npm run balance`.

## Caveat

The Veteran picks by projected score, and a Bottled curse scores nothing now. Part of the loss may be the bot taking one at a bad moment, or blocking with one. Check how often the bot bottles to block before changing the payout.
