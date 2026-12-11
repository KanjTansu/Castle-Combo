# Balance check with the Veteran's blocking off (v6)

Measured 2026-12-11 on v0.31.0. Check only: no rule, card data or AI code was changed, and nothing is rebalanced yet.

## Method

`block-hook.mjs` is a Node loader hook. While the engine's own `ai.ts` is loaded it replaces `BLOCK_WEIGHT = 0.25` with `$BLOCK_WEIGHT` in memory, and it adds 5 Seats to `SEAT_COUNTS` in `balance-cli.ts`. The files on disk and the shipped Veteran are untouched, and the unchanged `npm run balance` code produces every metric.

```
npm install && git checkout -- package-lock.json     # fresh worktree only
node --import ./.scratch/balance-v6/block-hook.mjs .scratch/balance-v6/check.ts 25
H="--import ./.scratch/balance-v6/block-hook.mjs packages/engine/src/balance-cli.ts --games 3360"
BLOCK_WEIGHT=0    node $H --seed 1 --suffix=-v6            # the v6 files
BLOCK_WEIGHT=0    node $H --seed 2 --suffix=-v6-seed2      # second seed
BLOCK_WEIGHT=0.25 node $H --seed 1 --suffix=-v6-blocking   # shipped Veteran on the same card data
node .scratch/balance-v6/compare.mjs > .scratch/balance-v6/tables.md
```

- Each run is 13,440 games: 3,360 at each of 2, 3, 4 and 5 Seats. Three runs side by side took 35 minutes on 16 cores.
- `check.ts` plays with the block-0 Veteran and compares every decision with the shipped `aiAction('veteran')`: 4,073 decisions over 100 games at 2 to 5 Seats, 221 differences, none on a turn where the Seat was not trailing.
- The v5 files are card data v0.28.0 at 2 to 4 Seats, so they differ from v6 in card data as well as in blocking. `-v6-blocking` is the like-for-like comparison.
- The data files do not record the block weight: the file suffix is the only marker.
- Outputs: `.scratch/balance-{data,metrics,dashboard}-v6*.{json,csv,html}`. `tables.md` holds every table behind the findings.

Win index = owners' wins ÷ the wins a random Seat expects × 100. The agreed band is 76–132 (19–33% win rate at 4 Seats). ± is one standard error; block-0 figures pool seeds 1 and 2 (6,720 games per Table size) unless stated.

## Findings with blocking off

1. **Turn order is fair.** Every place is within 2 standard errors of fair at every Table size (opening Seat 50.4±0.6 / 34.2±0.6 / 25.9±0.5 / 20.1±0.5% at 2 / 3 / 4 / 5 Seats). The shipped Veteran on the same data gives the opening Seat 21.7±0.7% at 4 Seats and 16.7±0.6% at 5.
2. **No adventurer is outside 76–132 on both seeds**, at 4 Seats or over all Table sizes, and none is never hired.
3. **moonlit-12** (cost 6, 1 Silver per Moonlit adventurer, 3 per Alchemists) is the strongest: 131±2 overall, and it grows with the Table: 114±3 / 129±3 / 131±3 / 152±4. Blocking hid it (118 overall, 134 at 5 Seats).
4. **daylight-21** (cost 2, two Hunters, 2 Silver per Bottled curse, Treasury 5 × 2): 129±2 overall, 134±3 at 4 Seats, 135±3 at 5, hired 67% of the times it is affordable. The same with blocking (128).
5. **Alchemists and Hunters lead.** moonlit-26 124±2, daylight-28 124±2 (136±3 at 5 Seats), daylight-09 119±2, daylight-07 121±2, moonlit-10 122±2 (133±4 at 5 Seats). An Alchemists-led Guild wins at 104–107, a Hunters-led one at 104–106.
6. **daylight-02** (cost 0, 5 per Bottled curse) is weak: 85±1 overall, 78±3 at 4 Seats, 72±3 at 5. With blocking it reads 98, because a blocking Veteran takes more Bottled curses (0.78 per Seat against 0.64).
7. **Mercenaries and Smiths trail.** A Mercenaries-led Guild wins at 89–92 (85–93 at 4 Seats), a Smiths-led one at 90–92. The weakest adventurers are daylight-18 83±1 (76±3 at 5 Seats), moonlit-18 83±2, daylight-17 83±2, daylight-06 84±2, daylight-12 84±2, daylight-05 86±1, daylight-27 87±2.
8. **Rarely hired:** moonlit-32 (cost 5, 9 points in the center column) is hired 5.0% of the times it is affordable, the next lowest are 10–15% (moonlit-36, daylight-06, moonlit-21, daylight-30, moonlit-19, daylight-38). Three of these are discount adventurers, which the Veteran's projection values at nothing.
9. **Bottled curses still lose.** A Guild with none wins at 119–121 (53% of Seats), with one at 84 (37%), with two at 64–72 (7%). Seats take 0.64 each.
10. **Charms and Silver.** Seats spend 9.7 Charms per game moving the Moon (2.8 per Seat at 4 Seats), never refresh a market, and end with 3.0 Charms and 9.3 Silver that scores nothing.
11. **Scores.** Average 69.4, lowest 29, highest 132, winners average 77.7 (79.7 against 69.7 at 4 Seats). The telemetry holds no standard deviation.
12. **Even-split Guilds lose:** a Guild split evenly between the markets wins at 74–75 (9% of Seats).

## What was an artifact of blocking

- The opening-Seat gap, and with it the reason for the extra starting Charm (backlog 04).
- **moonlit-06** at 73–78 ("out at 4 Seats" in v2 and v5): 83±3 at 4 Seats and 87±1 overall with blocking off. Early hires still win least (79 against 92–94).
- **moonlit-30** (77 → 86) and **daylight-33** (93 → 101) were held down by blocking.
- **moonlit-24** (118 → 108), **daylight-35** (113 → 106) and **daylight-02** (98 → 85) were held up by it.
- moonlit-12 was hidden by it (118 → 131).
- Blocking costs 1.7 points per Seat (67.7 → 69.4), adds 0.14 Bottled curses per Seat and 0.5 leftover Silver.
- Not artifacts: daylight-21, the Alchemists and Hunters lead, the Mercenaries and Smiths lag, the Bottled curse penalty and the leftover Silver are the same in both.

## What to rebalance first (not implemented)

1. moonlit-12: the only adventurer far out anywhere (152 at 5 Seats).
2. daylight-21: strongest cheap adventurer and the second most hired.
3. daylight-02 and the Bottled curse payout together: its buff to 5 per Bottled curse only looked enough under blocking.
4. The Mercenaries and Smiths low group (daylight-18, moonlit-18, daylight-17, daylight-06, daylight-12).
5. The Alchemists high group (moonlit-26, daylight-28), after 1 has been remeasured.
6. moonlit-32's 5% hire rate.

## Limits

- The 76–132 band was agreed for 4 Seats; using it at 5 Seats is a convention.
- Seeds 1 and 2 only. Differences under about 6 points for one adventurer at one Table size are noise.
- Veteran against Veteran only: the Veteran values a discount, a refresh and leftover Silver at nothing.
