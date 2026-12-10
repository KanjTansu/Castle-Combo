# Handoff: pick the next cards to buff and nerf

Date: 2026-12-10. Branch `main` at `0d6903a` (v0.22.0, pushed). The working tree is clean apart from the user's `lZEEKa3.png`, which stays out of commits.

## Goal for the next session

Choose the cards to buff and to nerf next, settle each change with the user, and apply it. Use the latest balance run as the baseline. Keep the edits to balance data in `packages/engine/src/data/adventurers.ts`.

## Where things stand

- `9d8174d` (v0.21.0) buffed 19 weak cards. The earlier handoff, `.scratch/handoffs/2026-12-10-weak-card-balance.md`, explains why.
- `0d6903a` (v0.22.0) added the **doubled Suit** rule: one adventurer may show one Suit twice. The rule text is in `GLOSSARY.md` (Suit) and in spec item 63 of `.scratch/night-bazaar/spec.md`. The same commit doubled the Suit on 14 cards and cut moonlit-35's cost from 2 to 1. See `git show 0d6903a`.
- Artifact with pick rate and win rate for every card on v0.22.0: https://claude.ai/artifact/GFDLanAJc6GZMEnVKrZTBD. Hovering a row or a dot shows the card face.

## Baseline (v0.22.0, `npm run simulate -- --games 1200 --seats 4 --seed 11`, about 5–6 minutes, run it in the background)

The target band, agreed with the user, is a win rate of **19–33%**. The neutral rate is 25% and the noise is about ±3%.

| group | card | pick | win |
|---|---|---|---|
| weak | daylight-13 | 80.2% | 17.2% |
| weak | moonlit-36 | 51.3% | 18.7% |
| weak | moonlit-19 | 68.0% | 18.9% |
| strong | daylight-37 | 87.7% | 37.5% |
| strong | moonlit-32 | 76.9% | 36.3% |
| strong | daylight-14 | 86.8% | 33.5% |
| strong | moonlit-24 | 83.8% | 33.4% |
| strong | moonlit-16 | 78.2% | 33.1% |

The other 70 cards sit inside the band.

## Lessons from the last session

- **Every change moves other cards.** After the first 7 doubled Suits, moonlit-35 dropped to 14.6% and a few others to about 18%. A second round was needed. Budget for one verification run after each batch, and treat a card at 18.5–19% as noise unless it shows up twice.
- **The strong cards have never been nerfed.** The user said not to nerf without asking, so ask before nerfing. daylight-37 has been the strongest card in every run (39–40%).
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
