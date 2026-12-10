# Night Bazaar art direction

Tokens: `packages/client/src/theme.css`. Portraits: `packages/client/src/components/SuitPortrait.tsx`.
Model: the user's own Night Bazaar card mockup (friendly bust portraits on light cards, hexagon Suit badges), pushed further with cel shading, attitude and a richer backdrop.
Approved targets: the Seers hero and the neutral passer-by. Every other Suit is drawn to match them.

## Technical frame

- React 19 DOM, plain CSS. All art is inline SVG in code. **No text in any SVG**: Thai text comes only from `th.ts`, set in Mitr (headings, card names) and Noto Sans Thai (body).
- Portrait `viewBox="0 0 120 90"` (4:3), fills its container width, `aria-hidden="true"` (the card carries the accessible name). Suit glyph `viewBox="0 0 24 24"`.
- Sizes: a normal card is 116-140px wide; a mini card is 36-48px wide. At mini size, face, headwear and one prop must still read. Detail below 2 units may drop out.
- Every colour is a `var(--token)`.

## Visual system

- **Mood:** friendly traders at a lantern-lit night market, confident and a little cheeky.
- **Shape language:** round heads (drawn 1.12x for a friendly read), soft shoulders, and one bold headwear or hair silhouette per Suit. House motifs are scalloped awnings, paper lanterns, sparkles and coins. Never use shields, banners, scrolls or heraldry.
- **Line:** `--ink` #1b1530 at 2 units for outer outlines and 1.25 for inner details, with round caps and joins. Every character piece has an outline.
- **Fills:** flat colour plus **one** cel-shade shape per surface. `Cel` draws a `--shade` crescent on the lower-right and a thin `--rim` line on the lit upper-left edge. Light always comes from the **upper left**.
- **Highlights:** small `--specular` dots on eyes, lanterns, pins and props. Use no gradients on figures, only on the backdrop and the prop glow.
- **Attitude:** asymmetric poses. The head tilts 3-6°, the shoulders tilt the other way, and one hand is raised holding the prop. The prop or headwear may cross the bust edge or the awning.
- **Faces:** always visible, with cheeks (`--cheek`). Use one of four expressions: `smile` (closed happy eyes), `grin` (open eyes, open mouth), `smirk` (raised brow and a wink), `calm` (lowered lids).
- **Detail density:** about 15 shapes per character. The face is the focal point, the prop second, the backdrop last.

## Palette roles (hex)

| Role | Tokens |
|---|---|
| Table (dark night) | `--surface-night` #120f26, `--surface-raised` #1d1940, `--surface-sunken` #0c0a1c, `--text` #f3ecdc, `--text-muted` #b9b2d0 |
| Card bodies | `--card-body-moonlit` #ecebfa (lavender), `--card-body-daylight` #fcf1dc (cream), `--card-box` #ffffff, `--card-box-edge-moonlit` #c9c6ea, `--card-box-edge-daylight` #ecd3a6 |
| Card text | `--card-text` #1c1838 (14.4:1 or better on both bodies), `--card-text-muted` #55507a (6.3:1 or better), `--danger-on-card` #a3261c |
| Moonlit frame | `--moonlit-deep` #211c58 frame, `--moonlit-frame-dot` #3b3690 dots; awning `--moonlit-mid` #34308a / `--moonlit-awning-b` #262170 |
| Daylight frame | diagonal stripes `--daylight-mid` #b8650f / `--daylight-deep` #7a3f08; awning `--daylight-edge` #e0912f / `--daylight-awning-b` #f6c15e |
| Lanterns | `--lantern-wire` #3a3150, `--lantern-glow` #ffe6a0, `--lantern-moonlit` #5c58c4, `--lantern-daylight` #e0912f |
| Skin | `--skin-1` #f5d0ae, `--skin-2` #e2aa80, `--skin-3` #b87a52, `--skin-4` #7a4c32 |
| Hair | `--hair-black` #241e33, `--hair-brown` #5c3824, `--hair-auburn` #a2492a, `--hair-silver` #c9c5d6 |
| Shading | `--ink` #1b1530, `--shade` rgb(44 26 80 / .24), `--rim` rgb(255 250 235 / .9), `--specular` #fff, `--ground-shadow`, `--cheek` |
| Coins, highlight | `--silver` #d7dbe6, `--silver-edge` #8a90a6, `--silver-shine` #fff, `--gold` #f2c45a (open market, active Seat, picked card) |

## Suits

Each hexagon badge has a solid Suit fill and a white glyph (`--suit-glyph`) at 4.6:1 or better. A Suit is also told apart by glyph silhouette, never by colour alone.

| Suit | Fill / tint | Glyph | Character (own design) |
|---|---|---|---|
| Seers (โหราจารย์) | `--suit-seers` #1f74b8 / `-tint` #cfe3f5 | Open eye with a star pupil | Card reader in a tall indigo head wrap that twists up past the awning, gold crescent pin, raised brow and wink, fanning five star cards in a raised hand |
| Alchemists (นักปรุงธาตุ) | `--suit-alchemists` #12806a / #cde8df | Round flask with one bubble | Young brewer with wild auburn curls, brass goggles pushed up on the forehead, grinning, holding a bubbling flask up to the light |
| Enchanters (นักร่ายมนตร์) | `--suit-enchanters` #7546b8 / #e2d6f3 | Four-point sparkle with a dot | Silver-haired elder with a high moon-shaped bun and a long beaded earring, calm smile, cupping a floating paper lantern |
| Hunters (นักล่า) | `--suit-hunters` #4a7a26 / #dfe7c8 | Upward arrow with split fletching | Wiry tracker in a wide conical reed hat tipped back, a leaf tucked in the band, grinning, bow stave rising over one shoulder |
| Mercenaries (ทหารรับจ้าง) | `--suit-mercenaries` #bf3a2e / #f5d3c8 | Two crossed blades | Broad sellsword with a shaved side and a braided crest, scar across one brow, smirking, a long-handled hammer resting on the shoulder |
| Smiths (ช่างตีเหล็ก) | `--suit-smiths` #b85a0c / #f6dcc0 | Hammer over an anvil top | Smith with a short bob and a knotted bandana, soot on one cheek, leather apron, hammer raised over a glowing horseshoe |
| No Suit | `--neutral-tint` #e4e1ec, `--neutral-accent` #757089 | (none) | Passer-by with tousled brown hair, happy closed-eye smile, mustard scarf, no trade prop |

**Badge rule:** a pointy-top hexagon `--suit-chip` wide (`--suit-chip-mini` on mini cards), solid Suit fill, 1px `--ink` edge, white glyph centred at 60% of the badge. Glyphs use 2-unit white strokes, round caps, and one closed silhouette. Badges stack downward when an Adventurer has two Suits.

## Portrait construction (shared by every Suit)

Drawing order, in the 120x90 frame:
1. `Backdrop`
   - Base: `--suit-X-tint`, with a vertical gradient into `--suit-X` at 32% opacity at the bottom.
   - Atmosphere: Moonlit gets 3 white sparkles; Daylight gets 4 `--gold` motes.
   - Lantern string `M0 16 Q60 44 120 16` with lanterns at x = 12, 34, 86, 108. Lanterns alternate between the market colour and the Suit colour, each with a glow halo.
   - Scalloped awning at the top edge (6 scallops, y 0-13) in the market's two stripe colours.
2. `GroundShadow`: an ellipse at (62, 90).
3. Props behind the body, if any.
4. `Torso`: the shared shoulder outline from y 62 to 90, in the Suit cloth, tilted -3 to -5°.
5. Collar or costume accent, pendant.
6. `Head`
   - Shared neck, ears at x 47.5/72.5, face ellipse centred at (60, 44) with rx 12.5 and ry 13.5.
   - Eyes at (55, 45)/(65, 45). `back` hair goes behind the face; `front` hair and headwear go over it.
   - Tilt about (60, 58).
7. The raised forearm and prop on the right (x 78-110), with the hand drawn in front of the prop.
8. `BottomFade`: y 76-90 fades into `--card-body-{market}` so the bust melts into the card.

Vary skin and hair across the cast (no two neighbouring Suits share both). Use the Suit colour on the main garment, never on skin or hair.

## Card anatomy (normal card: width W, height 1.4W, ratio 5:7)

- **Frame:** `--card-frame` thick, `--radius-lg`.
  - Moonlit: `--moonlit-deep` with a faint `--moonlit-frame-dot` dot pattern.
  - Daylight: 45° stripes of `--daylight-mid`/`--daylight-deep`.
- **Body:** `--card-body-{market}`, `--radius-md` inside the frame.
- **Portrait band:** full body width at the top, with its top corners rounded to match the body. It takes the height left after the text rows (about 0.64W to 0.70W), cropping the 4:3 art top and bottom.
- **Cost:** a round `--cost-coin` coin, `--silver` face, `--silver-edge` ring, a `--silver-shine` highlight at the upper left, and a Mitr number in `--card-text`. It overlaps the portrait's top-left corner, inset `--space-1`.
- **Suit badges:** hexagons stacked down the portrait's top-right corner, inset `--space-1`, first Suit on top.
- **Name:** Mitr 600 in `--card-text`, centred, one line with ellipsis, about 0.17W tall.
- **Card data:** everything on a card comes from the engine's `AdventurerDef` (`suits`, `ability`, `scoring`, `discount`, `moon`); `cardText.ts` turns it into text and inline icon tokens through the templates in `th.card`. The drawn text is decorative; screen readers get `th.cardLines` (the same sentences as `th.cardText`). There is no client-side stand-in model any more.
- **Ability line:** two lines of 10 to 11px Noto Sans Thai in `--card-text`, centred, one line per Effect (who gains, Silver and/or Charms, optional "per" a Suit badge, a market tile, a bottle glyph, or words for a cost limit or for filled or empty Guild cells); a fill of the Treasuries is its own line. A discount ribbon sits on the bottom edge of the portrait: a notched band in the colour of the market it discounts, with that market's tile on each side of a Silver coin showing the amount (for example −1); a discount for both markets has a gold band with the Moonlit tile on the left and the Daylight tile on the right. It has no words; a portrait keeps its telling details above the bottom fifth of the frame on a card with a discount.
- **Moon icon:** a round crescent badge under the cost coin, indigo with a gold crescent when the Moon moves to the Moonlit Stalls, amber with a pale sun-gold crescent for the Daylight Stalls.
- **Scoring box:** two lines tall at the bottom.
  - `--card-box` fill with a 1px `--card-box-edge-{market}` edge, `--radius-md`, inset `--space-1`.
  - A round points coin on the left (`--moonlit-deep` or `--daylight-deep` fill, white Mitr number) and the condition text on the right: per (a Suit, a market, a cost limit or Bottled curses, in the Guild; a Suit or a market also in its row, column or cross with a 3x3 grid glyph), distinct Suits, missing Suits, a set of Suit badges, "if the Guild has a Bottled curse", or a Treasury (a chest instead of the coin, showing its capacity, or stored/capacity once the card is in a Guild).
- **Mini card:** frame plus portrait only, cropped to fill; one `--suit-chip-mini` badge in the top-right corner; no text; the name goes in `aria-label`/`title`.
- **Bottled curse:** the face-down back, the same at normal, mini and enlarged size. The market frame (indigo dots or amber stripes), a `--surface-raised` body with a soft `--bottle-glow`, and a corked round bottle (`--bottle-glass`, `--bottle-cork`) holding a dark `--bottle-brew` with a `--charm` swirl. No cost, badge, portrait or text; its accessible name is "ขวดต้องสาป".

## Table layout (2-5 Seats, no scrolling)

- **Enlarged card:** hovering, focusing or clicking a card shows the same card at 280px wide beside it, kept inside the viewport, so the text can be read.

Three columns sit under a top bar: **Markets** (left) | **Your Guild** (centre) | **Opponent rail** (right).

- **Top bar** (`--topbar-h`): title, room code, turn status, the Moonfall countdown pill and the notice. Moonfall itself is a toast fixed under the bar: it takes no layout space and never takes the pointer.
- **Markets:** Moonlit Stalls above Daylight Stalls, 3 normal cards each (the coin shows your price after discounts), each with a compact "Bottled curse" button under it. A footer holds the deck count and the discard pile, whose names open as a popover over the cards. The open market gets a `--gold` ring and the Moon token.
- **Guild** (centre): a head row (name, Silver, Charms), one reserved 28px row for the Charm actions and the neighbor choice (it wraps on narrow columns), then the Guild window. Guilds grow in any direction, so the window is the bounding box of your cards plus, on your turn (or while empty), the legal spots; cells outside both are blank gaps. The window can reach 4 x 4, so its cards scale down to fit the space left (container query units drive `--card-w`, `--card-h`, frame, coin, badge and text sizes, never above the token size, always 5:7): no overflow, no scrolling. Legal spots use a dashed gold border, bright when a card is picked.
- **Rail** (`--rail-w`): one panel per opponent, clockwise from you, holding the name, Silver and Charm chips, then their placed cards moved into a fixed 3x3 frame of mini cards.
  - Click or press Enter on a panel to enlarge that Guild in an overlay over the centre column at normal size. Esc closes it.
  - The active Seat gets a gold ring.

**Changed from the first brief:** cards are now 5:7 instead of 5:6. Mini cards keep 5:6.

| Viewport | Card (market, Guild cap) | Mini | Rail | Market column height | Own Guild 4x4, worst case |
|---|---|---|---|---|---|
| 1440x900 | 140x196 | 48x58 | 340px, 2x2 | 2x306 + 16 = 628 of 812 | 552x716 left: 124px cards |
| 1280x720 | 125x175 | 40x48 | 290px, 2x2 | 2x285 + 16 = 586 of 636 | 487x504 left: 86px cards |
| 1180x820 | 116x162 | 36x43 | 224px, 1x4 | 2x260 + 8 = 528 of 752 | 528x632 left: 109px cards |
| 1024x768 | 116x162 | 36x43 | 224px, 1x4 | 2x260 + 8 = 528 of 700 | 372x544 left: 87px cards |

A market is border 4 + padding + header 32 + card + bottle button 26 + footer 24. "Worst case" is your turn with a card picked, Charm buttons and a neighbor choice showing (two or three control rows). Widths are unchanged from the first brief. With 2-3 Seats the rail keeps its width and leaves space empty.
