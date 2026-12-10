# Handoff: pick the next cards to buff and nerf

Date: 2026-12-10. Branch `main` at `c8b0193` (v0.22.2, a client CSS fix). The baseline below is the balance data of `0d6903a` (v0.22.0, pushed). The first round of changes is done; see "Round 1 result". The working tree is clean apart from the user's `lZEEKa3.png`, which stays out of commits.

## Goal for the next session

Choose the cards to buff and to nerf next, settle each change with the user, and apply it. Use the latest balance run as the baseline. Keep the edits to balance data in `packages/engine/src/data/adventurers.ts`.

## Where things stand

- `9d8174d` (v0.21.0) buffed 19 weak cards. The earlier handoff, `.scratch/handoffs/2026-12-10-weak-card-balance.md`, explains why.
- `0d6903a` (v0.22.0) added the **doubled Suit** rule: one adventurer may show one Suit twice. The rule text is in `GLOSSARY.md` (Suit) and in spec item 63 of `.scratch/night-bazaar/spec.md`. The same commit doubled the Suit on 14 cards and cut moonlit-35's cost from 2 to 1. See `git show 0d6903a`.
- Artifact with pick rate and win rate for every card on v0.22.0: https://claude.ai/artifact/GFDLanAJc6GZMEnVKrZTBD (slug `7b751894-4cdd-4eb6-855f-e9ca236926c8`, the same artifact). Hovering a row or a dot shows the card face.

## Baseline (v0.22.0, `npm run simulate -- --games 1200 --seats 4 --seed 11`, about 5–6 minutes, run it in the background)

The target band, agreed with the user, is a win rate of **19–33%**. The neutral rate is 25%. A run is deterministic: the same seed gives the same report (`simulate.test.ts`). So the noise of about ±3% is the spread between seeds, not between reruns. To check a borderline card, rerun with another seed.

"pick" below is the simulator's "hire rate" column.

| group | card | pick | win |
|---|---|---|---|
| out of band | daylight-13 | 80.2% | 17.2% |
| out of band | daylight-37 | 87.7% | 37.5% |
| out of band | moonlit-32 | 76.9% | 36.3% |
| edge (within 0.5% of the band) | moonlit-36 | 51.3% | 18.7% |
| edge | moonlit-19 | 68.0% | 18.9% |
| edge | daylight-14 | 86.8% | 33.5% |
| edge | moonlit-24 | 83.8% | 33.4% |
| edge | moonlit-16 | 78.2% | 33.1% |

The other 70 cards sit inside the band. Treat both edges the same way: an edge card is noise unless it shows up out of band again in a second seed.

## Notes on the out-of-band cards

- **daylight-13** (cost 3, `hunters`, scores 1 per distinct Suit): a doubled Suit barely helps, because `distinct` counts each Suit once. It needs a number tweak (cost, silver or points).
- **daylight-37** (cost 4, `smiths`, scores 3 per `smiths`, counting itself): the closest peer is moonlit-16, which pays cost 7 for 3 per Suit. The obvious nerfs are cost 4 → 5 or 3 → 2 points per `smiths`.
- **moonlit-32** (cost 5, `alchemists` + `smiths`, scores 2 per `smiths`): it was 30.2% in the previous run, so confirm it with a second seed before nerfing it.
- **moonlit-36** (edge): it has no self-synergy (`per` with `discount`), so a doubled Suit would be only a mild buff.

## Round 1 result (applied to `adventurers.ts`)

Decisions with the user: keep the 19–33% band. Change a card only when it is out of band on **both** seed 11 and seed 12. The noise between seeds is about ±4%, not ±3%: seed 12 put 12 cards out of band that seed 11 had inside it.

| card | change | win rate, seed 11 / 12, before → after |
|---|---|---|
| daylight-37 | cost 4 → 5; 3 per `smiths` in the Guild → in the Cross | 37.5 / 38.2 → 27.9 / 27.5 |
| daylight-13 | silver 4 → 2; 1 → 2 points per distinct Suit | 17.2 / 17.0 → 23.2 / 24.2 |
| daylight-02 | the ability's three lines become two: `silver: 2, charms: 2` and `fill: 1` (the user wanted no more than two lines) | ? / 19.9 → 20.1 / 17.5 |

The edge cards and moonlit-32 came back into the band on seed 12 and were left alone. daylight-37 is the first Daylight card that costs 5.

Rejected variants for daylight-37 (each with the daylight-13 change):
- Cost 5 alone gave 33.8 / 37.8.
- Swapping abilities with daylight-11 made it stronger (37.3 / 39.9), because the new ability also counts `smiths`.
- Cost 5 plus the swap gave 35.8 / 38.2.

The source of its strength was scoring the whole Guild.

## Watch next round

- **moonlit-18**: 17.5–18.9% in six variant runs and 17.6% on the seed 12 baseline. After round 1 it reads 20.3 / 18.4.
- **daylight-02**: 17.5% on seed 12 after round 1. The daylight-37 nerf weakened `smiths` combos, and daylight-02 is a Smith.
- **moonlit-24**: 33.1% on both seeds after round 1, just over the band.

## Lessons from the last session

- **Every change moves other cards.** After the first 7 doubled Suits, moonlit-35 dropped to 14.6% and a few others to about 18%. A second round was needed. Budget for one verification run after each batch, and treat a card at 18.5–19% as noise unless it shows up twice.
- **The strong cards have never been nerfed.** The user said not to nerf without asking, so ask before nerfing. daylight-37 has been the strongest card in every run: 39–40% before v0.22.0, and 37.5% on v0.22.0.
- **A doubled Suit is a cheap buff.** It works best on a card whose own scoring or ability counts that Suit, because the card then counts itself twice (moonlit-26 went from 17.8% to 32.0%). On a card with no self-synergy it is a mild buff.
- The bot (`aiAction`) may undervalue moving the Moon. Moon cards can look weaker in the simulation than they would in human play.

## Open questions to settle with the user first (`instruction.md` §3)

1. Is nerfing allowed this time? Which strong cards, and how (higher cost, fewer points, a smaller ability)?
2. For the 3 weak cards: a doubled Suit, number tweaks, or both? moonlit-19 and moonlit-36 are within noise, so should they be left alone?
3. Should moonlit-32 be in scope? It went from 30.2% to 36.3% in one run, which could be noise.
4. Keep the 19–33% band, or tighten it toward 25%?

## How to work

- Compare each card with cards of the same cost and Suit (`scoring`, `ability`, `moon`, `cost` in `adventurers.ts`).
- To test variants faster, the `simulateBalance` and `BalanceReport` exports can simulate patched data in a temporary script. Delete the script afterwards.
- Number tweaks need no new test. A rule change needs `tdd`. Finish with `npm run typecheck` and `npm test` (221 tests, all green on v0.22.0).
- To refresh the artifact after a new simulation, re-render the card faces with `renderToStaticMarkup(<AdventurerCard size="normal" />)` through Vite `ssrLoadModule`, using a temporary file in `packages/client/src` that you delete afterwards. Put the card CSS from `theme.css` and `table.css` in a shadow root, with `:root` replaced by `:host`. Then republish `index.html` and `cards.json` to the slug `7b751894-4cdd-4eb6-855f-e9ca236926c8`. The build scripts were in the OS temp folder and may be gone.

## Suggested skills

- `mattpocock-skills:grilling`: settle the open questions above before editing.
- `ponytail:ponytail`: keep each change to the smallest data edit.
- `mattpocock-skills:tdd`: only for a new rule.
- `commit-kanj`: at the end. It runs `fable:fable-judge` first.

User preferences: reply in Thai and write project files in English. The user decides whether to commit and whether to push.
