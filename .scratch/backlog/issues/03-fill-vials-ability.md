# Treasuries that fill during the game, and new ability and scoring families

Status: ready-for-agent

Grilled with the user on 2026-12-10 (23 questions, all confirmed). The rulebook shows the fill ability on card art
("2 on each purse", pages 2 and 11) but does not say whether stored Gold can be spent or counts for the tie-break;
those two rules below are the user's decisions.

Build in this order. Step 1 is its own commit, before any new mechanic.

## 1. Rename Vial to Treasury

- English term **Treasury**, Thai **คลัง**. Rename everywhere: engine (`type: 'treasury'`, `treasurySilver`), client,
  tests, `GLOSSARY.md`, ADR 0002, `docs/art-direction.md`. About 54 occurrences in 17 files.
- Card icon becomes a chest. Do not redraw portraits; a vial drawn in a portrait stays as a prop.
- No rule changes in this commit.

## 2. Treasuries hold Silver during the game

- New ability effect "fill Treasuries": put a fixed N Silver from the supply on every face-up Treasury in the hiring
  Seat's Guild, the placed adventurer included. No `per` form. It can sit beside other effects on one card.
- Silver above a Treasury's capacity is lost. A Treasury hired later gets nothing. A Bottled curse gets nothing.
- Stored Silver is locked: it cannot pay for a hire and does not count for the tie-break.
- Each Treasury prints its points per stored Silver. The seven existing Treasuries stay at 1.
- At game end, Silver in hand fills the remaining capacity automatically, highest points per Silver first.
- The tie-break stays Silver in hand at game end.

## 3. New ability counts

- Per empty Guild cell: 9 minus filled cells, counted after the adventurer is placed.
- Per filled Guild cell: every card in the Guild, the placed adventurer and Bottled curses included.
- Per face-up adventurer whose printed cost is at most N, or at least N. Printed cost, not the discounted one; the
  placed adventurer counts itself; Bottled curses do not count.

## 4. New scoring conditions

- X points if the Guild has at least one Bottled curse.
- X points per Bottled curse.
- X points per face-up adventurer whose printed cost is at most N, or at least N.

All three count the whole Guild; none has a row, column or Cross form.

## 5. Discount for both markets

One adventurer lowers the cost of hires from both markets by the same amount. It stacks with other discounts, cost
never goes below 0, and it does not lower its own hire.

## 6. Card changes

Keep 39 + 39 adventurers. Suit, cost, market and Moon icon stay; anything not listed stays.

| Card | Was | Becomes |
|---|---|---|
| `moonlit-06` | ability: 2 Silver | ability: fill Treasuries 2 |
| `daylight-08` | ability: 3 Silver | ability: 1 Silver, fill Treasuries 1 |
| `moonlit-05` | ability: 1 Charm; Treasury capacity 5, 1 point | ability: fill Treasuries 2; Treasury capacity 4, 2 points |
| `daylight-36` | ability: 3 Silver | ability: 1 Silver per empty cell |
| `moonlit-33` | ability: 2 Silver | ability: 1 Silver per filled cell |
| `moonlit-19` | scoring: 2 per Mercenary | scoring: 6 if any Bottled curse |
| `daylight-02` | scoring: 2 per Smith in column | scoring: 2 per Bottled curse |
| `daylight-12` | ability: 3 Silver | ability: 1 Silver per adventurer costing at most 1 |
| `moonlit-23` | scoring: 2 per distinct Suit | scoring: 2 per adventurer costing at least 5 |
| `daylight-39` | scoring: 2 per distinct Suit | scoring: 2 per adventurer costing at most 1 |
| `moonlit-21` | discount: Daylight 1 | discount: both markets 1 |

These numbers are starting values. After the build, run `npm run simulate` and propose changes only for cards that
come out clearly too strong or too weak. Watch `daylight-36` (8 Silver as a first hire for cost 3) and `moonlit-05`
(fills itself for 4 points at once).

## 7. Display and AI

- A Treasury shows "stored / capacity" all game. The Projected score counts stored Silver.
- The placement preview shows a fill through the change in Projected score, not as Silver gained.
- No new AI logic: the Veteran already picks by Projected score.

## 8. Glossary and spec

- **Vial** becomes **Treasury** with the rules in section 2; add "Vial" to its _Avoid_ list beside "Purse".
- **Ability**: it gives Silver or Charms, or fills Treasuries.
- **Scoring condition**: the list of what a counting condition names gains printed cost and Bottled curses. "None
  counts every adventurer" still holds.
- Update `.scratch/night-bazaar/spec.md` to match sections 2 to 5.

## Left out

The reference game's "1 point per Silver on all Treasuries" scoring: the user did not ask for it.
