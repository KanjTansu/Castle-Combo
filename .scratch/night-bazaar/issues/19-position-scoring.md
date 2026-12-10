# 19: Position scoring

**What to build:** The scoring family from the reference game that Night Bazaar lacks and the reference uses most (12 of its 78 cards): points if the adventurer sits in one of its printed cells of the finished 3×3 Guild. Eight adventurers change their scoring condition to use it.

**Blocked by:** none

**Status:** done

## Confirmed behavior

Grilled with the user on 2026-12-10 (7 questions, all confirmed).

- A face-up adventurer in a printed Position at game end scores its printed points once. A Bottled curse scores nothing.
- Eight Positions: top, middle or bottom row; left, center or right column; four corners; four edges (the middle cell of each side).
- **Projected score**: the Guild can still grow in any direction, so points count only when the adventurer is in a printed Position in every 3×3 window that still contains all placed cards (Bottled curses included). For example, a top-row adventurer counts only once the Guild is three rows tall. These points never drop later. A full Guild has exactly one window, so `finalScores` needs no separate end-game rule.
- **AI**: unchanged.
- **Card text**: "ถ้าอยู่" followed by a 3×3 grid icon with the scoring cells highlighted. The screen-reader wording names the Position in words. The icon legend ("?" button) explains the icon.

## Card changes

Scoring only; cost, Suits, ability, discount and Moon icon stay.

| Card | Was | Becomes |
|---|---|---|
| `moonlit-27` | 2 per Enchanter | 6 if in the top row |
| `moonlit-22` | 2 per Alchemist | 7 if in the left column |
| `moonlit-32` | 2 per Smith | 6 if in the center column |
| `moonlit-38` | 5 per pair of Enchanters | 8 if in the right column |
| `daylight-15` | 2 per Mercenary | 6 if in the bottom row |
| `daylight-11` | 2 per Smith | 5 if in the middle row |
| `daylight-32` | 3 per set of Smith + Alchemist | 4 if in a corner |
| `daylight-30` | 3 per set of Smith + Seer | 3 if on an edge |

## Checklist

- [x] Engine: the new scoring type, driven by tests through `finalScores`, `projectedScores` and `previewPlacement`: each of the eight Positions, a Bottled curse, Guilds with negative rows or columns, a partial Guild whose Position is open, and one whose Position is certain
- [x] Data: the eight cards, and the families checked in `adventurers.test.ts`
- [x] Client: card text, screen-reader wording and icon legend; `GridGlyph` draws the center cell as "this card" today, which the new icon must not do
- [x] Checked in the gallery (`?gallery`): the condition fits on one line
- [x] Full test suite and typecheck are green
- [x] Balance: run `npm run simulate -- --games 1200 --seats 4 --seed <11|12>` in the background. The band is a 19–33% win rate; a card is out only when it is out on both seeds. Report every such card, and ask the user before changing any value

## Watch out

The Veteran picks by Projected score, so it does not see an undecided Position early in the game. If the eight cards come out low, the cause may be the AI and not the cards: ask the user whether to change the AI or the points.

## Comments

Built on 2026-12-10. The scoring type is `{ type: 'position', points, position }`; the engine exports `inPosition`, which the card icon reuses. The dashboard of `npm run balance` describes the new type too.

Balance, first pass (points as in the table): all eight cards came out weak, at 13.2–21.4% win rate on seeds 11 and 12. Over 150 Veteran games the Position still scored in 76–100% of the hires, so the points were too low and the AI was not the cause. The user approved raising them to about what each card's old scoring condition earned per game:

| Card | First points | Points now | Win rate now, seed 11 / 12 |
|---|---|---|---|
| `moonlit-27` | 6 | 9 | 23.0 / 19.1 |
| `moonlit-22` | 7 | 10 | 22.5 / 20.8 |
| `moonlit-32` | 6 | 9 | 19.7 / 22.9 |
| `moonlit-38` | 8 | 10 | 21.4 / 23.6 |
| `daylight-15` | 6 | 9 | 21.8 / 22.8 |
| `daylight-11` | 5 | 9 | 18.1 / 16.7 |
| `daylight-32` | 4 | 7 | 21.1 / 22.2 |
| `daylight-30` | 3 | 6 | 22.0 / 21.0 |

Out of the 19–33% band on both seeds, not retuned:

- Low, all Smiths: `daylight-08` (16.7 / 16.5), `daylight-11`, `daylight-18` (17.7 / 17.9), `daylight-22` (18.2 / 18.1), `daylight-27` (17.5 / 18.9). Four of the eight changed cards had counted Smiths, so fewer cards now reward collecting them.
- High: `daylight-10` (37.9 / 33.7), `daylight-34` (35.2 / 36.0), `moonlit-31` (33.1 / 37.5). The first two were already the highest at 4 Seats before this ticket.
