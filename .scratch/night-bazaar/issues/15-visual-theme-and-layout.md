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
- Added on request beyond the original scope: an enlarged card on hover, focus or click; sample ability, scoring, discount and Moon icon display on cards; a development-only playable mock; a face-down card back for Bottled curses; a restyled waiting room and final-score screen.
- Development-only pages (not in the production bundle): `?gallery` (all portraits), `?preview=N` (a sample Table with 2 to 5 Seats), `?mock` (Home, waiting room, Table, final scores, played alone against random bots with the real engine and rules).
- Merged with main at v0.5.0: cards, Silver, Charms, Bottled curses and scoring now read real engine data, and the earlier client-only stand-in model is gone.
- Shortcuts left for later tickets (marked `shortcut:` in code): portraits are per Suit, and adventurers without a Suit show a neutral passer-by, until tickets 13 and 17; `preview/sampleCatalog.ts` gives the 36 placeholder adventurers that have no data on main sample Suits, abilities and scoring, for the development pages only (13); the mock keeps its own waiting room with bot Seats because the real one needs a server (10).
- Card text is 10 to 11px at normal card size; the enlarged card is how it is meant to be read.
- Portraits are per Suit; per-adventurer portraits are ticket 17.
