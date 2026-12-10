# Handoff: pick the next cards to buff and nerf

Date: 2026-12-10. This handoff is merged together with two changes made after round 1: the Veteran bot now blocks the leading Seat, and the Silver coin has a darker outline. The working tree is clean.

## Goal for the next session

Round 2 has nothing to change: with the blocking Veteran, no card is out of the 19–33% band on both seeds. Open this handoff again when a new card, rule or bot change moves the balance, and start from "Baseline (blocking Veteran)".

## Where things stand

- `9d8174d` (v0.21.0) buffed 19 weak cards. The earlier handoff, `.scratch/handoffs/2026-12-10-weak-card-balance.md`, explains why.
- `0d6903a` (v0.22.0) added the **doubled Suit** rule: one adventurer may show one Suit twice. The rule text is in `GLOSSARY.md` (Suit) and in spec item 63 of `.scratch/night-bazaar/spec.md`. The same commit doubled the Suit on 14 cards and cut moonlit-35's cost from 2 to 1.
- `a2f163a` (v0.23.0) applied round 1. See "Round 1 result".
- `1e7fbb5` and `ebf6463` made the Veteran block: when even its best placement leaves it behind the leading Seat, each placement also counts a quarter (`BLOCK_WEIGHT = 0.25` in `packages/engine/src/ai.ts`) of the points that Seat's best placement would lose. The simulation plays Veteran against Veteran, so this changed every card's numbers. No card data changed.
- Artifact with pick rate and win rate for every card: https://claude.ai/artifact/GFDLanAJc6GZMEnVKrZTBD (slug `7b751894-4cdd-4eb6-855f-e9ca236926c8`, the same artifact). Hovering a row or a dot shows the card face. It was built from v0.22.0 data and this account's sessions can no longer reach it ("not found").
- Newer artifact, built on 2026-12-10: https://claude.ai/artifact/QCZ18AHJeDYFCSYzYzcofJ (slug `bbdf17b8-b487-466e-a641-a98298f1b04d`). It shows v0.23.0 card faces with the blocking Veteran's numbers on seeds 11 and 12. Republish `index.html` and `cards.json` to this slug.

## Rules agreed with the user

- The target band is a win rate of **19–33%**. The neutral rate is 25%.
- Change a card only when it is out of band on **both** seed 11 and seed 12.
- Ask the user before each nerf.
- A card's ability has at most two lines.

A run is deterministic: the same seed gives the same report (`simulate.test.ts`). The noise is the spread between seeds, about ±4%. On v0.22.0, seed 12 put 12 cards out of band that seed 11 had inside it.

## Baseline (blocking Veteran)

Command: `npm run simulate -- --games 1200 --seats 4 --seed <11|12>`. One run takes about 8 minutes, so run it in the background. No card is out of band on both seeds. Nine are out on one seed (win rate, seed 11 / seed 12):

| group | card | seed 11 | seed 12 |
|---|---|---|---|
| high on one seed | moonlit-24 | 36.6% | 31.6% |
| high on one seed | daylight-34 | 32.9% | 36.3% |
| high on one seed | daylight-10 | 32.1% | 35.9% |
| high on one seed | moonlit-31 | 31.4% | 34.4% |
| high on one seed | moonlit-32 | 33.8% | 30.0% |
| high on one seed | daylight-32 | 33.4% | 29.0% |
| high on one seed | daylight-14 | 28.7% | 33.3% |
| low on one seed | moonlit-11 | 17.6% | 20.9% |
| low on one seed | moonlit-07 | 22.6% | 18.8% |

Blocking variants that were compared, by the number of cards out of band on both seeds: no blocking 1, 1 for 1: 5, weight 0.5: 4, weight 0.25: 0, only when the leader loses at least 4 points: 3, at least 6 points: 3, only when the leader plays next: 4, no Bottled-curse blocks: 3.

## Baseline before blocking (v0.23.0, old Veteran)

Kept for comparison. One run took about 5–6 minutes.

"pick" is the simulator's "hire rate" column. Of the 78 cards, 65 are inside the band on both seeds. The table lists the other 13. Each cell is pick / win.

| group | card | seed 11 | seed 12 |
|---|---|---|---|
| out on both seeds | moonlit-24 | 80.7% / 33.1% | 77.8% / 33.1% |
| low on one seed | moonlit-11 | 91.8% / 21.9% | 93.2% / 16.8% |
| low on one seed | moonlit-02 | 92.9% / 21.5% | 93.6% / 17.3% |
| low on one seed | daylight-02 | 76.5% / 20.1% | 74.8% / 17.5% |
| low on one seed | daylight-05 | 88.9% / 20.6% | 88.2% / 18.2% |
| low on one seed | moonlit-18 | 70.7% / 20.3% | 70.3% / 18.4% |
| high on one seed | moonlit-31 | 88.1% / 29.3% | 89.5% / 37.9% |
| high on one seed | daylight-10 | 91.5% / 32.9% | 92.6% / 37.3% |
| high on one seed | moonlit-12 | 86.2% / 35.4% | 89.5% / 30.4% |
| high on one seed | daylight-28 | 89.9% / 31.6% | 90.2% / 34.0% |
| high on one seed | moonlit-16 | 79.1% / 34.0% | 76.5% / 30.8% |
| high on one seed | moonlit-26 | 94.0% / 33.7% | 92.9% / 31.9% |
| high on one seed | daylight-09 | 87.9% / 33.2% | 88.4% / 27.4% |

Notes:

- **moonlit-24** (cost 7, `seers` + `smiths`, 5 per set of `seers` + `smiths`) is the only card that meets the two-seed rule, and it is 0.1% over the band.
- **daylight-10** is 0.1% inside the band on seed 11 and 4.3% over it on seed 12. It is the closest to a second candidate.
- **moonlit-18** has a history of low results: 17.5–18.9% in six variant runs during round 1 and 17.6% on the v0.22.0 seed 12 baseline.
- No card is below the band on both seeds.

## Round 1 result (in `a2f163a`)

| card | change | win rate, seed 11 / 12, before → after |
|---|---|---|
| daylight-37 | cost 4 → 5; 3 per `smiths` in the Guild → in the Cross | 37.5 / 38.2 → 27.9 / 27.5 |
| daylight-13 | silver 4 → 2; 1 → 2 points per distinct Suit | 17.2 / 17.0 → 23.2 / 24.2 |
| daylight-02 | the ability's three lines become two: `silver: 2, charms: 2` and `fill: 1` | not recorded / 19.9 → 20.1 / 17.5 |

The daylight-02 change was made to cut the ability to two lines, not to buff the card. It lost win rate on seed 12.

moonlit-32 and the v0.22.0 edge cards (moonlit-36, moonlit-19, daylight-14, moonlit-24, moonlit-16) came back into the band on seed 12 and were left alone. daylight-37 is the first Daylight card that costs 5.

Rejected variants for daylight-37 (each with the daylight-13 change):
- Cost 5 alone gave 33.8 / 37.8.
- Swapping abilities with daylight-11 made it stronger (37.3 / 39.9), because the new ability also counts `smiths`.
- Cost 5 plus the swap gave 35.8 / 38.2.

The source of its strength was scoring the whole Guild.

## Lessons

- **Every change moves other cards.** After the first 7 doubled Suits, moonlit-35 dropped to 14.6% and a few others to about 18%. The daylight-37 nerf weakened `smiths` combos, which hurt daylight-02. Budget for one verification run on both seeds after each batch.
- **A nerf to cost alone may not be enough.** daylight-37 stayed out of band at cost 5 until its scoring area shrank.
- **A doubled Suit is a cheap buff.** It works best on a card whose own scoring or ability counts that Suit, because the card then counts itself twice (moonlit-26 went from 17.8% to 32.0%). On a card with no self-synergy it is a mild buff. It does nothing for `distinct` scoring, which counts each Suit once.
- The bot (`aiAction`) may undervalue moving the Moon. Moon cards can look weaker in the simulation than they would in human play.

## How to work

- Compare each card with cards of the same cost and Suit (`scoring`, `ability`, `moon`, `cost` in `adventurers.ts`).
- To test variants faster, the `simulateBalance` and `BalanceReport` exports can simulate patched data in a temporary script. Delete the script afterwards.
- Number tweaks need no new test. A rule change needs `tdd`. Finish with `npm run typecheck` and `npm test`.
- To refresh the artifact after a new simulation, re-render the card faces with `renderToStaticMarkup(<AdventurerCard size="normal" />)` through Vite `ssrLoadModule`, using a temporary file in `packages/client/src` that you delete afterwards. Put the card CSS from `theme.css` and `table.css` in a shadow root, with `:root` replaced by `:host`. Then republish `index.html` and `cards.json` to the slug `7b751894-4cdd-4eb6-855f-e9ca236926c8`. The build scripts were in the OS temp folder and may be gone.

## Suggested skills

- `mattpocock-skills:grilling`: settle each change with the user before editing (`instruction.md` §3).
- `ponytail:ponytail`: keep each change to the smallest data edit.
- `mattpocock-skills:tdd`: only for a new rule.
- `commit-kanj`: at the end. It runs `fable:fable-judge` first.

User preferences: reply in Thai and write project files in English. The user decides whether to commit and whether to push.
