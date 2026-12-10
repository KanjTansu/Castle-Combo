# Handoff: replace "per adventurer" scoring, fit the scoring box on one line

Written 2026-12-09; Task 1 was grilled with the user on 2026-12-10 and the decisions below are confirmed.
`GLOSSARY.md`, ADR 0002 and the spec already match them. Both tasks are implemented on branch
`claude/review-per-adventurer-scoring-handoff-2ee73e`; the new cards have not been looked at in the gallery, because
the worktree's client reads card data from the main checkout. Check them in `?gallery` after merging.

## State of the repo

`main` is at `5c8cffd` (v0.13.2), tests 178/178 green. The earlier scoring change (whole-Guild "per adventurer"
removed from `moonlit-32` and `daylight-20`) is in `d255418`.

## Task 1: new scoring conditions for seven cards (decided)

Scope: scoring conditions only. Abilities stay as they are. `daylight-36` (2 points per Hunter in the cross) stays.

| id | scoring today | new scoring condition |
|---|---|---|
| `daylight-03` | 1 point per adventurer in the cross | 1 point per Daylight adventurer in the cross |
| `moonlit-21` | 1 point per adventurer in the cross | 1 point per Moonlit adventurer in the cross |
| `moonlit-02` | 1 point per adventurer in the cross | 1 point per distinct Suit in the cross |
| `daylight-18` | 1 point per adventurer in the cross | 1 point per distinct Suit in the cross |
| `moonlit-20` | 2 points per adventurer in the cross | 1 point per distinct Suit in the cross, cost 6 → 5 |
| `daylight-35` | 2 points per Enchanter in the Guild | 1 point per distinct Suit in its row |
| `moonlit-33` | 2 points per Smith in the Guild | 2 points per distinct Suit in its column |

The last two were added by the user to cut the 18 "per Suit in the Guild" cards and to weaken two overpowered ones.

Rules:

- Counting follows the existing area rules: the card counts itself (its own market, its own Suits), Bottled curses
  count for nothing.
- Engine: `distinct` gains an optional `area` (`row`, `column`, `cross`); `per` gains a `market` alternative to `suit`.
- `per` scoring always names a Suit or a market. Tighten the data test (`adventurers.test.ts`, the `s.suit ?? s.area`
  line) to enforce it, and remove what becomes unused in `packages/client/src/th.ts`: `th.card.scoring.anyone` and the
  `'นักผจญภัย'` fallback in `scoringText`. Fixtures in `ai.test.ts`, `engine.test.ts`, `simulate.test.ts` and
  `cardText.test.ts` use unsuited `per` and need updating.

Card text (Thai), each followed by the area grid icon:

- Distinct Suits: "ต่อ" and a distinct-Suits icon (three badges in three Suit colours), then the grid icon, or
  "ในกิลด์" for the whole-Guild cards. The user chose an icon over the words "อาชีพที่ไม่ซ้ำกัน" so it fits one line.
- Per market in the cross: "ต่อ", the market icon (the same one abilities use), the grid icon.
- A "?" button in the Table's top bar opens an icon legend (`IconLegend.tsx`) that explains every card icon.
- Screen-reader sentences keep the full words, for example "1 แต้ม ต่อนักผจญภัยแผงจันทรา ในแถวและคอลัมน์นี้" and
  "2 แต้ม ต่ออาชีพที่ต่างกัน ในแถวนี้".

Points: start with the values in the table, then run `npm run simulate -- --games 1000 --seats 4 --seed 1` (about 200
seconds) and compare with this baseline, taken on unchanged data on 2026-12-10 (a neutral win rate is 25%):

| id | cost | hire rate | win rate |
|---|---|---|---|
| `moonlit-20` | 6 | 91.8% | 23.6% |
| `daylight-18` | 2 | 88.0% | 22.7% |
| `daylight-03` | 1 | 87.2% | 19.7% |
| `moonlit-02` | 3 | 83.7% | 17.6% |
| `moonlit-21` | 4 | 77.8% | 21.3% |
| `daylight-35` | 3 | 88.5% | 49.3% |
| `moonlit-33` | 5 | 84.8% | 43.5% |

For the first five, propose new points to the user if a win rate moves more than 5 points from its baseline. For
`daylight-35` and `moonlit-33` the goal is a drop toward 25%; propose new points if either ends above 35% or below 15%.
Do not change points without asking.

Result on 2026-12-10, after the user set `moonlit-20` to cost 5 and 1 point and `daylight-35` to 1 point (same
command, win rates): `moonlit-20` 19.0%, `daylight-18` 23.7%, `daylight-03` 22.8%, `moonlit-02` 18.7%, `moonlit-21`
17.4%, `daylight-35` 35.7%, `moonlit-33` 33.4%. The first five are within 5 points of the baseline. `daylight-35` is
0.7 above the 35% line; the user has not been asked about it again.

Out of scope, filed separately: an ability that puts Silver on Vials during the game
(`.scratch/backlog/issues/03-fill-vials-ability.md`).

## Task 2: scoring box on one line

The user's words: "Recheck card in 1.) Can it be 1 line as attached image."

The reference image shows a scoring box as one line: points coin, the word "per", one icon. In the app the condition
wraps to two lines at normal card size (140px wide, condition text 10px in a 98px box):

- `daylight-03`: "ต่อ นักผจญภัย" on line one, the grid icon on line two.
- `daylight-01` (พรานหนุ่มใจกว้าง, the element the user selected): "ต่อ [Hunter icon] ในแถว" on line one, the row grid
  icon on line two.

Confirmed with the user on 2026-12-10: do this in the same piece of work as task 1, as a separate commit. After task 1,
check every card and make the condition fit one line. The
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

## Next steps

Merge the branch into `main` when the user says to (version bump in the merge commit), run the full suite there,
then open `?gallery` and check the seven cards and the icon legend (`?preview=3`, the "?" button).
