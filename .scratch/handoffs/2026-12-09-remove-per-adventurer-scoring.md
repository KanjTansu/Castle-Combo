# Handoff: remove "per adventurer" scoring, fit the scoring box on one line

Date: 2026-12-09. Written in worktree `game-logo-sound-alert-9f66b7`; reviewed against the code the same day.

## State of the repo

`main` is at `c932f73` (v0.13.1), which only adds this file. The work is in `d255418` (v0.13.0), tests 178/178 green
at that commit. That merge holds everything from the previous session
(favicon and logo kit, turn chime with mute button, card hover on the final scores, and the first scoring change below).
Read the commit for details: `git show d255418`.

Already done there: the whole-Guild form "1 point per adventurer in the Guild" was removed from `moonlit-32` and
`daylight-20` (now 2 points per Smith / per Seer), and `packages/engine/src/data/adventurers.test.ts` fails if any card
uses `per` scoring with neither `suit` nor `area`.

## Task 1: remove the remaining "per adventurer" scoring

The user's words: "Remove Per adventurer ability because it is too easy to use it."

The user attached a screenshot of `daylight-03` (ยามเฝ้าแผง), whose scoring box reads "1 ต่อ นักผจญภัย" with the cross
grid icon. So this is `per` scoring with no `suit`, which now only exists with `area: 'cross'`. Five cards have it in
`packages/engine/src/data/adventurers.ts`:

| id | Suits | ability | scoring today |
|---|---|---|---|
| `moonlit-02` | Alchemists | 1 Silver per Alchemist | 1 point per adventurer in the cross |
| `moonlit-20` | Alchemists, Hunters | 2 Silver | 2 points per adventurer in the cross |
| `moonlit-21` | Seers | 1 Charm | 1 point per adventurer in the cross |
| `daylight-03` | Mercenaries | 1 Silver per Daylight adventurer | 1 point per adventurer in the cross |
| `daylight-18` | Smiths | 1 Charm | 1 point per adventurer in the cross |

Confirm first, in one question: the user wrote "ability" but the screenshot shows the scoring box. Abilities of the
form "Silver per X" also exist, so check that only scoring is meant.

Open decision, not yet asked: every adventurer must keep a scoring condition (the data test requires it), so each of
the five needs a replacement. Grill the user on this before editing. Last time the user picked "2 points per
adventurer of the card's own Suit" for the two whole-Guild cards; do not assume the same answer here:

- `moonlit-20` has two Suits, so "its own Suit" needs a choice.
- `moonlit-02` already gains Silver per Alchemist, so scoring per Alchemist would double up on one Suit.

The suited cross card `daylight-36` (2 points per Hunter in the cross) is out of scope and stays.

Before editing any card, run the balance simulation on the unchanged data and keep the numbers for the five cards:
`npm run simulate -- --games 1000 --seats 4 --seed 1` (about 200 seconds). No baseline is saved in the repo.

Follow-up once the five are changed:

- Tighten the data test so `per` scoring always needs a `suit` (`adventurers.test.ts`, the `s.suit ?? s.area` line and
  its comment).
- `suit` could then become required on the `per` variant of `Scoring` in `packages/engine/src/index.ts`. Several engine
  tests use unsuited `per` as a fixture (`ai.test.ts`, `engine.test.ts`, `simulate.test.ts`) and
  `packages/client/src/cardText.test.ts` checks its Thai text, so that is a wider change. Ask before doing it.
- If the type is tightened, two things in `packages/client/src/th.ts` become unused: `th.card.scoring.anyone`, and the
  `'นักผจญภัย'` fallback in `scoringText` (the screen-reader sentence).
- Re-run the same simulation and compare the five cards with the baseline taken above.
- Record the rule "`per` scoring always names a Suit" in `GLOSSARY.md` or an ADR. `docs/adr/0002` lists
  "row/column/cross" as a scoring family; that stays true because of `daylight-36`.

## Task 2: scoring box on one line

The user's words: "Recheck card in 1.) Can it be 1 line as attached image."

The reference image shows a scoring box as one line: points coin, the word "per", one icon. In the app the condition
wraps to two lines at normal card size (140px wide, condition text 10px in a 98px box):

- `daylight-03`: "ต่อ นักผจญภัย" on line one, the grid icon on line two.
- `daylight-01` (พรานหนุ่มใจกว้าง, the element the user selected): "ต่อ [Hunter icon] ในแถว" on line one, the row grid
  icon on line two.

My reading, to confirm with the user: after task 1, check every `per` card and make the condition fit one line. The
selected element was a suited row card, so the request likely covers row and column cards too, not only the five above.
The cheapest fix is in the templates at `th.card.scoring.per` in `packages/client/src/th.ts`: the grid icon already
shows the area, so the words "ในแถว" / "ในคอลัมน์" could go, leaving "ต่อ {who} {grid}". The screen-reader sentence comes
from `th.cardLines` (built from `scoringText` in the same file) and should keep the words.

That fix only covers row and column cards. The cross template is already "ต่อ {who} {grid}" with no area words, and
`daylight-03` still wraps, because "นักผจญภัย" is long. Task 1 removes that word from every card, but check two more
shapes in the gallery before calling it done: the suited cross card `daylight-36`, and the whole-Guild cards, whose
template is "ต่อ {who} ในกิลด์".

Files: `packages/client/src/th.ts` (templates), `packages/client/src/cardText.ts` (`scoringTokens`),
`packages/client/src/components/CardText.tsx`, `packages/client/src/table.css` (`.adv-box`, `.adv-condition`, `.ct-grid`),
`packages/client/src/cardText.test.ts`. Check the result in the dev gallery (`?gallery`) at both card sizes and in the
enlarged card, with the `client-dev` entry in `.claude/launch.json`.

## Not verified last session

Nobody has listened to the turn chime. The code runs without console errors, and the mute button toggles and persists.

## Suggested skills

Follow the everyday loop in `instruction.md` section 3, in this order:

- `mattpocock-skills:grilling`: first, for the replacement scoring of the five cards and the one-line wording.
- `mattpocock-skills:domain-modeling`: to record the rule change in `GLOSSARY.md` or an ADR.
- `/implement`: only the user can start it. Ask them to type it, then wait.
- `mattpocock-skills:tdd`: for the data test and the card-text tests.
- `commit-kanj`: to commit; it runs `fable:fable-judge` first.
