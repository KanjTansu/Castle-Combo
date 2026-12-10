# Rebalance plan (card data v0.25.0)

Status: done. The user approved all five card changes on 2026-12-10 and they are applied; see "Result" at the end. The open rule questions are still open.

Source: `.scratch/balance-dashboard.html`, from `npm run balance -- --games 3360 --seed 1`: 10,080 Veteran-vs-Veteran games, 3,360 each at 2, 3 and 4 Seats.

**Win index** = an adventurer's owners' wins ÷ the wins a random Seat expects × 100. 100 is neutral at every seat count. The agreed band of 19–33% win rate at 4 Seats is 76–132. One standard error is about 2–3 points over all games and about 5 points for one seat count.

## What the run shows

- No adventurer is outside 76–132 over all seat counts. Six are outside it at 4 Seats, and each of the six leans the same way at 2 and 3 Seats.
- Seven of the eight strongest adventurers are two-Suit adventurers that score a set of their own two Suits (they count themselves). Hires showing Enchanters win most (index 111); a Guild that shows Enchanters most wins at 111 too.
- **The Seat that opens the Rounds loses.** Win index by place in turn order: 83 / 118 at 2 Seats, 73 / 112 / 117 at 3, 63 / 100 / 114 / 124 at 4. This is larger than any card outlier.
- Bottled curses lose: a Guild with none wins at 121, with one at 88, with two at 63. Seats take 0.67 on average.
- A Guild split evenly between the markets wins at 80; a Daylight-led one at 107, a Moonlit-led one at 98.
- A Seat ends with 9.7 Silver that scores nothing and 3.0 Charms. Seats spend 8.8 Charms per game on moving the Moon (about 2.9 per Seat); the Veteran never refreshes a market.

## Proposed card changes

Win index is shown as all seat counts (2 / 3 / 4 Seats).

| # | Adventurer | Now | Evidence | Proposal |
|---|---|---|---|---|
| 1 | daylight-10 | cost 3, `hunters` + `seers`, 1 Charm, 4 per set of `hunters` + `seers`, Moon | 129 (121 / 126 / 139), hired 53% of the times it is affordable | Nerf: cost 3 → 4, the cost of daylight-14 and daylight-24, which score the same 4 per set |
| 2 | daylight-34 | cost 3, `mercenaries` + `enchanters`, 1 Silver per Moonlit adventurer, 4 per set | 130 (126 / 129 / 137), the highest | Nerf: cost 3 → 4, for the same reason |
| 3 | moonlit-24 | cost 7, `seers` + `smiths`, 2 Silver per `smiths`, 5 per set | 129 (128 / 123 / 136); high in every baseline since v0.20.0 | Nerf: 2 → 1 Silver per `smiths` |
| 4 | moonlit-18 | cost 4, `enchanters` + `hunters`, 1 Silver per `hunters`, 5 if no `mercenaries` | 77 (84 / 77 / 69), the lowest; low in every baseline since round 1; net efficiency −0.9 | Buff: cost 4 → 3 |
| 5 | daylight-02 | cost 0, `smiths`, 2 Silver + 2 Charms, fill 1, 4 per Bottled curse, Moon | 82 (91 / 82 / 74), hired 13.5% | Buff: 4 → 5 per Bottled curse |

Changes 1 and 2 also take a little from the Enchanters and from the set-of-own-Suits group, so no separate change is proposed for those.

## Seen, but not proposed

- **moonlit-06** (78; 79 / 84 / 71) and **daylight-33** (86): both score per missing Suit. The Veteran hires them early, when an empty Guild misses every Suit and the projected score is at its highest, and those early hires win at 66 and 71. Hired late they win at 95 and 102. This is the bot's projection, so a human would not play them this way. Leave the data alone.
- **Discount adventurers** (moonlit-36, moonlit-21, moonlit-03, daylight-22, daylight-35) are hired 9–13% of the time they are affordable. The Veteran's projected score gives a discount no value, and neither does the net-efficiency figure. Their win index is 91–115, so no change is supported.
- **moonlit-13** (121; 131 at 4 Seats) is hired only 12% of the time. Watch it after changes 1–3.

## Open questions for the user (rules, not card data)

Tracked as backlog issues: `.scratch/backlog/issues/04-opening-seat-disadvantage.md`, `05-bottled-curse-payout.md` and `06-leftover-silver.md`.

1. **Opening-Seat disadvantage.** Is it a rule problem or a Veteran problem? The Seat that opens always buys first after Moonfall, and the trailing Veteran blocks the leader. Two checks would tell them apart: rerun with `BLOCK_WEIGHT = 0` in `ai.ts`, and rerun with the opening Seat rotating each Round. A fix (for example extra starting Silver for early Seats) is a rule change: it needs `GLOSSARY.md`, the spec and `tdd`.
2. **Bottled curse payout.** A Bottled curse is close to a lost game. Is that intended, or should `BOTTLED_SILVER` / `BOTTLED_CHARMS` in `rules.ts` go up?
3. **Leftover Silver.** 9.7 Silver per Seat scores nothing. Is that acceptable?

## After approval

Apply the approved rows in `packages/engine/src/data/adventurers.ts`, run `npm run balance -- --games 3360 --seed 1 --suffix=-v2`, and compare `.scratch/balance-dashboard-v2.html` with this run. Every change moves other adventurers, so check the whole table again, not only the changed rows.

## Result (v2)

Same command with `--suffix=-v2` on the changed data: `.scratch/balance-dashboard-v2.html`. Win index, before → after:

| Adventurer | All seat counts | 4 Seats | Hired when affordable |
|---|---|---|---|
| daylight-10 | 129 → 123 | 139 → 131 | 53.1% → 49.9% |
| daylight-34 | 130 → 124 | 137 → 133 | 37.9% → 33.7% |
| moonlit-24 | 129 → 121 | 136 → 123 | 36.2% → 33.5% |
| moonlit-18 | 77 → 82 | 69 → 79 | 24.2% → 27.1% |
| daylight-02 | 82 → 95 | 74 → 87 | 13.5% → 14.5% |

- No adventurer is outside 76–132 over all seat counts. At 4 Seats two remain: daylight-34 (133, one point over, inside one standard error) and moonlit-06 (73, the bot-projection case above).
- No unchanged adventurer moved more than 6 points; the largest are moonlit-19 (+5.8) and moonlit-15 (−4.6).
- The macro numbers did not move: average score 68.6 → 68.4, Bottled curses per Seat 0.67 → 0.73, Enchanters still 111, and the opening Seat at 4 Seats 63 → 66.

# Round 3 (after Position scoring, card data v0.27.0)

Status: done. The user approved all six changes on 2026-12-10.

Method: `npm run balance -- --games 3360` on seeds 1 and 2, Veteran against Veteran. A card is out only when its 4-Seat win index is outside 76–132 on both seeds. `.scratch/balance-dashboard-v3.html` is before the changes and `.scratch/balance-dashboard-v4.html` after, both seed 1.

Position scoring replaced scoring conditions that counted Smiths on four cards. A Guild that shows Smiths most fell from 101 to 71 / 70 at 4 Seats, and the cards that score a set of their own two Suits stood out more.

| Card | Change | 4 Seats before, seed 1 / 2 | After |
|---|---|---|---|
| daylight-10 | 4 → 3 per set | 152 / 150 | 122 / 114 |
| daylight-24 | ability 3 → 1 Silver | 143 / 131 | 119 / 113 |
| moonlit-31 | 4 → 3 per set | 134 / 135 | 114 / 111 |
| daylight-34 | cost 4 → 5 | 134 / 133 | 125 / 121 |
| daylight-08 | 4 → 7 if no Seers | 61 / 65 | 104 / 94 |
| daylight-22 | 3 → 5 per pair of Smiths | 66 / 75 | 124 / 122 |

- daylight-24 was out on one seed at first, and on both (143 / 133) once the other cards changed.
- Raising moonlit-31's cost to 5 instead left it at 141 / 135.
- After: no card is out on both seeds. daylight-12 is out on one (75 / 78). Smiths are at 95 / 93, and the average score stays at 67.
- The opening Seat won at 69 / 72 at 4 Seats; fixed afterwards with 1 extra starting Charm (backlog 04).
