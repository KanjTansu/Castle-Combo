# 15: Visual theme and layout

**What to build:** The Table looks like Night Bazaar: Moonlit Stalls adventurers in deep indigo, Daylight Stalls adventurers in warm amber, a clear icon for each of the six Suits, small opponent Guilds that can be enlarged, and a layout that fits desktop and tablet screens without scrolling.

**Blocked by:** 01

**Status:** ready-for-human

**Assigned:** another contributor, outside these agent sessions. Agents don't start this ticket; review their pull request only when the user asks.

- [x] Market colors and the six Suit icons are applied
- [x] Every adventurer card has a portrait area showing an original Night Bazaar character for its first Suit (six SVG portraits, one per Suit), drawn to a written art direction brief; cards without a Suit show a neutral portrait
- [x] Opponent Guilds, Silver and Charms show small and can be enlarged
- [x] The whole Table fits a desktop and a tablet screen

## Comments

Implemented on branch `ticket-15-visual-theme-and-layout`. Notes for the tickets that build on it:

- Design rules are in `docs/art-direction.md`; tokens in `packages/client/src/theme.css`; Table and card styles in `table.css`. Components: `AdventurerCard`, `SuitIcon`, `SuitPortrait`, `GuildView`, `OpponentPanel`, `ResourceBadge`, `CardText`, `CardZoom`.
- Checked in a browser with 5 Seats: no scrolling and no clipped card text at 1440x900, 1280x720, 1180x820 and 1024x768. Below 1024px wide the Table stacks and scrolls.
- Added on request beyond the original scope: an enlarged card on hover, focus or click; sample ability, scoring, discount and Moon icon display on cards; a development-only playable mock.
- Development-only pages (not in the production bundle): `?gallery` (all portraits), `?preview=N` (a sample Table with 2 to 5 Seats), `?mock` (Home, waiting room, Table, final scores, played alone against random bots with the real engine).
- Shortcuts left for later tickets (marked `shortcut:` in code): the six Suits are a client-only type in `suits.ts` (06, 13); `cardInfo.ts` is a display-only model for ability, scoring, discount and Moon icon, fed only by the preview fixture (06, 07, 13); Silver, Charms and Seats beyond 2 reach `Table` only through its optional `presentation` prop (02, 04, 09); `mock/mockGame.ts` holds mock-only Moon movement, resources and sample scoring that are NOT the game rules (02, 04, 05, 06, 07); the waiting-room and final-score screens under `mock/` are drafts for tickets 09, 07 and 12.
- Card text is 10 to 11px at normal card size; the enlarged card is how it is meant to be read.
- Portraits are per Suit; per-adventurer portraits are ticket 17.
