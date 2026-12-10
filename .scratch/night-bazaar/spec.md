# Night Bazaar: v1 game specification

Status: done

Vocabulary follows `GLOSSARY.md`. Decisions recorded in `docs/adr/0001-colyseus-server-authoritative.md` and `docs/adr/0002-original-adventurer-set.md`. The reference rulebook is `castle_combo_rules_en.pdf`; every rule below that is not marked **New** keeps the reference behavior.

## Problem Statement

A group of friends wants to play a short, tactical tableau-building card game together in the browser, in Thai, without installing anything or creating accounts. Some evenings there are not enough people, so empty seats need AI players, and a dropped connection must not ruin the game for everyone else.

## Solution

Night Bazaar (ตลาดราตรี) is an online card game for 2–5 seats. Adventurers gather at a night market to be hired. Each player takes 9 turns, hiring one adventurer per turn from the Open market and placing it into their 3×3 Guild. The Moon decides which of the two markets (Moonlit Stalls or Daylight Stalls) is open; cards and Charms move it, and in most Rounds the Moonfall switches it to the other market after one Seat's turn. Each adventurer gives an immediate reward when hired and scores points at game end depending on where it sits and what surrounds it. The highest score wins.

A host opens a Table, shares a Room code, fills empty seats with AI players, and starts. A Colyseus server referees every move. All game text is Thai.

## User Stories

### Joining and setting up a table

1. As a host, I want to create a Table from the home screen, so that I can invite friends to play.
2. As a host, I want a 6-character Room code shown when my Table opens, so that I can share it with friends.
3. As a player, I want to join a Table by typing a Room code and a display name, so that I can play without an account.
4. As a player, I want a clear Thai error message when a Room code does not exist or the Table is full or already started, so that I know why I cannot join.
5. As a host, I want to see every Seat (2–5) in the waiting room with who sits in it, so that I know who is coming.
6. As a host, I want to set each empty Seat to closed, Apprentice AI or Veteran AI, so that the game has the number of players I want.
7. As a host, I want to set the turn timer to off, 60 seconds or 120 seconds, so that the pace suits my group.
8. As a host, I want to start the game once at least 2 Seats are filled, so that we can begin.
9. As a player in the waiting room, I want to see the host's settings update live, so that I know what game we are about to play.
10. As a player, I want to leave the waiting room, freeing my Seat, so that someone else can take it.

### Game setup

11. As a player, I want each market to start with its deck shuffled and 3 face-up adventurers, so that the game begins like the reference game.
12. As a player, I want the Moon to start at the Daylight Stalls, so that the opening is the same every game.
13. As a player, I want every Seat, the opening Seat included, to start with 15 Silver and 2 Charms, so that no Seat starts ahead.
14. As a player, I want the opening Seat chosen at random and turns to go in Seat order, so that turn order is fair.

### Taking a turn

15. As the active player, I want to optionally spend one Charm to move the Moon to the other market, so that I can hire from the market I need.
16. As the active player, I want to optionally spend one Charm to discard the 3 adventurers in the Open market and reveal 3 new ones, so that I can escape a bad market.
17. As the active player, I want the game to stop me from spending more than one Charm per turn, so that the rules hold.
18. As the active player, I want to hire one of the face-up adventurers in the Open market by paying its cost in Silver minus my discounts, so that I can grow my Guild.
19. As the active player, I want discounts from my Guild applied automatically, never below 0, and never from the adventurer I am hiring right now, so that I pay the correct cost.
20. As the active player, I want to take any face-up adventurer in the Open market for free as a Bottled curse, gaining 6 Silver and 2 Charms, so that I can recover when I am short of Silver.
21. As the active player, I want to place the hired adventurer in my Guild orthogonally adjacent to an existing adventurer (except the first), so that my Guild grows by the rules.
22. As the active player, I want the game to stop me from placing an adventurer that would make my Guild wider or taller than 3, so that my Guild always ends as a 3×3 grid.
23. As the active player, I want the hired adventurer's ability applied right after placement, counting itself, so that I receive my Silver and Charms immediately.
24. As the active player, I want to choose which neighbor an ability refers to when it mentions "one neighbor", whether that neighbor gains or its Guild is counted for my gain, so that I can pick the better target.
24a. As the active player, I want to pick one of the two gains when an ability joins them with OR, so that I take the one worth more to me.
25. As the active player, I want abilities that give opponents resources to apply to every other Seat, so that the card text works as written.
26. As the active player, I want the Moon moved according to the hired adventurer's Moon icon (no move for a Bottled curse or a card without an icon), so that my hire shapes the next player's choice.
27. As a player, I want both markets refilled to 3 face-up adventurers at the end of each turn, so that the next player has a full choice.
28. As a player, I want a market's discard pile shuffled into a new deck when its deck runs out, so that the market keeps going.
29. As a player, I want a market that cannot be refilled to 3 to keep playing with the adventurers it has, and to close when it is empty, so that a nearly exhausted market still works.
30. As a player, I want the Moon to stay at the remaining market once one market closes, with Moon icons, the Charm Moon move and Moonfall no longer having any effect, so that play continues sensibly.
31. As a player, I want discarded adventurers visible as a public pile beside their deck, so that I can track what has gone.

### Moonfall (New)

32. As a player, I want Moonfall to happen a set number of times per game (7 with 2 Seats, 5 with 3, 7 with 4, 5 with 5), at most once per Round, in Rounds chosen at random when the game starts, so that the twist is not the same every game.
32a. As a player, I want each Moonfall to happen after a randomly chosen Seat finishes all four turn steps, the next Seat to play being the one that opens its turn at the switched market. Every Seat is that Seat once before any Seat is again, except that with 2, 3 or 4 Seats the opening Seat is skipped once per game, so that every other Seat carries the Moonfall burden equally often and the opening Seat once less (2 Seats: 3 and 4; 3 and 4 Seats: 1 and 2). With 5 Seats every Seat is that Seat once.
32b. As a player, I want to learn at the start of each Round whether it has a Moonfall and after which Seat's turn, and nothing about later Rounds, so that I can plan one Round ahead but not further.
33. As a player, I want Moonfall to happen after any Moon icon on that Seat's adventurer, so that the next Seat always opens its turn at the other market. A Moonfall after the last Seat of a Round counts for the opening Seat of the next Round.
34. As a player, I want a "Moonfall in N turns" counter always visible, counting the current turn (it shows 1 during the turn Moonfall follows), and showing "no Moonfall this Round" when the Round has none or it has already happened, so that I can plan around it.
35. As a player, I want a short visible animation or notice when Moonfall happens, so that I notice the market change.

### Guild and preview

36. As the active player, I want legal placement spots highlighted when I pick an adventurer, so that I do not try illegal placements.
37. As the active player, I want to hover a legal spot and see the immediate reward and how my projected final score changes, so that I can compare placements.
38. As a player, I want every Seat's projected score (its score if the game ended now) visible at all times, so that I can follow the race.
39. As a player, I want small views of every opponent's Guild, Silver and Charms that I can enlarge, so that I can plan against them.
40. As a player, I want to see whose turn it is and the turn timer counting down, so that I know when I must act.
40a. As a player, I want the opening Seat marked on the table, so that I know which Seat opens every Round.

### Game end and scoring

41. As a player, I want the game to end once every Seat has 9 adventurers, so that the game length is fixed.
42. As a player, I want my leftover Silver placed at game end into the room left on my Treasuries, the Treasury with the most points per Silver first, and each Treasury to score its printed points per Silver it holds, so that stored Silver scores as much as it can. An ability can put Silver from the supply on my face-up Treasuries during the game; that Silver is locked there, and what does not fit is lost.
43. As a player, I want each adventurer's scoring condition evaluated against my own Guild only, with Bottled curses scoring nothing and providing no suit, so that scoring follows the rules.
43a. As a player, I want some adventurers to score a fixed number of points if they end the game in one of their printed Positions, so that where I place a card matters beyond its neighbors.
44. As a player, I want each remaining Charm to be worth 1 point, so that saving Charms is a real choice.
45. As a player, I want ties broken by most leftover Silver, counting all the Silver I hold at game end including what goes onto my Treasuries but not the Silver an ability stored on them, and shared victory if still tied, so that the winner is clear.
46. As a player, I want a final-score screen with a per-adventurer breakdown for every Seat, so that I understand how the scores came about.
47. As a host, I want a rematch button that starts a new game at the same Table with the same Seats and settings, keeping a disconnected human's Seat under Takeover, leaving out any human who has left the Table for good and refusing to start with fewer than 2 Seats, so that we can play again quickly.

### AI players

48. As a host, I want Apprentice AI to play random legal moves while avoiding obvious blunders (it never spends a Charm, and never picks a placement that lowers its own projected score when another would not), so that new players have an easy opponent.
49. As a host, I want Veteran AI to choose the move with the best projected final score from all its legal moves this turn (including moving the Moon with a Charm, but never refreshing the market, whose new cards it cannot see; ties go to a hire over a Bottled curse, then to the most Silver left), and, when even its best move leaves it behind the Seat with the highest projected score, to add to each placement a quarter of the points that Seat's best placement in the Open market would lose with that adventurer gone, so that experienced players have a real opponent.
50. As a player, I want AI turns to take a short visible pause, so that I can follow what the AI did.

### Connection problems

51. As a player, I want my Seat taken over by Veteran AI if I am disconnected for 30 seconds, so that the game continues without me.
52. As a player, I want my Seat held for 10 minutes after I disconnect and handed back when I reconnect within that time (after it I have left the Table for good), so that I can keep playing my own game.
53. As a player, I want the AI to play my turn when the turn timer runs out and my Seat handed back for my next turn, so that one slow player does not stall the Table.
54. As a player, I want to see which Seats are currently under Takeover, so that I know who is really playing.
55. As a player, I want the server to reject any illegal move I send, so that nobody can cheat by modifying their client.
56. As a player, I want deck order hidden from every client, so that nobody can see upcoming adventurers.

### Language and presentation

57. As a Thai player, I want all screens, rules text and adventurer text in Thai, so that I can play in my own language.
58. As a player, I want Thai text in Noto Sans Thai and headings and card names in Mitr, so that small card text stays readable.
59. As a player, I want Moonlit Stalls adventurers in deep indigo and Daylight Stalls adventurers in warm amber, so that I can tell the markets apart at a glance.
60. As a player, I want each of the six Suits to have its own clear icon, so that I can count suits quickly.
61. As a player on a desktop browser or tablet, I want the whole Table to fit the screen, so that I can play without scrolling around.

### Card set

62. As a designer, I want 78 original adventurers (39 Moonlit, 39 Daylight) defined in a data file, so that balance changes are data edits.
63. As a designer, I want each adventurer to have a cost of 0–7, 1–2 Suits (possibly one Suit doubled, which counts twice per Suit and in sets but once for distinct and missing Suits), an optional Moon icon, an optional discount, one ability and one scoring condition, so that the set fits the rules.
64. As a designer, I want each Suit to appear about 15–20 times across the set, weighted toward its home market, so that suit strategies are viable.
65. As a designer, I want to run about 1,000 Veteran-vs-Veteran games and get win rates and hire rates per adventurer, so that I can find over- and under-powered cards.

## Implementation Decisions

- **Shape**: a TypeScript monorepo-style project with three parts: a pure rules engine, a Colyseus game server, and a React + Vite client. The server also serves the built client. Everything ships as one Docker image built from a multi-stage Dockerfile; `docker compose up` runs it locally, and in production Railway pulls and runs that image from Docker Hub. A GitHub Action runs the typecheck and tests on every push to `main`, then pushes the image to Docker Hub as `latest`. (ADR 0001)
- **Rules engine** (the main seam): pure, deterministic, no I/O. Public interface:
  - `createGame(config, seed)`: config holds seat count and the card set; returns the initial state.
  - `legalActions(state, seat)`: every legal move for that seat right now.
  - `applyAction(state, seat, action)`: returns the next state, or a rule error for an illegal action.
  - `finalScores(state)`: per-seat totals plus a per-adventurer breakdown, Treasury allocation, Charm points and tie-break result.
  - Also exposes a projection helper used for the placement preview and live projected scores.
- **Turn as actions**: a turn is a short sequence of actions (optional Charm use, hire or Bottled curse with a placement position, ability choice such as neighbor) so that `legalActions` can enumerate options at each step. Refill, Moon movement and Moonfall happen automatically inside `applyAction`.
- **Randomness**: a seeded random source lives inside the game state; shuffles draw from it. The same seed and actions always produce the same game.
- **Abilities and scoring as data**: each adventurer's ability and scoring condition is a declarative description (a small set of effect and scoring families: per Suit, per market, per distinct Suit, per missing Suit, row / column / row-and-column cross, Suit sets and pairs, "if Suit is missing", per printed cost limit, per adventurer with a discount, per Bottled curse, "if the Guild has a Bottled curse", "if in a Position" (one row, one column, the four corners or the four edges), per filled or empty Guild cell (abilities only), Treasury capacity and points, Treasury fills, opponent and neighbor gains, gains counted in one neighbor's Guild, a choice of two gains joined by OR, discounts by market or for both markets). The engine interprets these descriptions; no per-card code.
- **Counting rules**: an ability that gains "per" something counts the hiring player's Guild, also when the gain goes to a neighbor or to the opponents, unless it names one neighbor's Guild: then it counts the chosen neighbor's Guild at that moment and the hiring player gains. Both sides of an OR count the same chosen neighbor's Guild, and only the picked side applies. A "per" scoring condition counts the scoring adventurer itself when it matches; the Cross counts it once, not once for its row and again for its column. A cost limit counts face-up adventurers by printed cost, not the discounted one. Filled Guild cells include Bottled curses and the placed adventurer, and empty cells are 9 minus the filled ones, counted after placement. A fill is a fixed amount, with no "per" form. A discount scoring condition counts the face-up adventurers that have a discount, the scoring adventurer included, and no Bottled curse. Cost-limit, discount and Bottled-curse scoring conditions count the whole Guild, with no row, column or Cross form. A Position condition scores its full points once, however many of its cells exist. Before the Guild is full, the projected score counts it only when the adventurer is in a printed Position in every 3×3 window the Guild can still become, so those points never drop later. A discount for both markets follows the same rules as a one-market discount. The tie-break compares all the Silver a Seat holds at game end, before any of it is stored on Treasuries; Silver an ability stored on a Treasury is not held and does not count.
- **Card data**: 78 adventurers in a data file holding numbers and effect descriptions; Thai display text lives in the Thai language file, keyed by adventurer id. (ADR 0002)
- **Moonfall** (New): `createGame` draws the Moonfall schedule from the seeded source: which Rounds have one (count per Seat count from a data file: 2 → 7, 3 → 5, 4 → 7, 5 → 5) and, for each, the Seat it follows. The next Seat to play comes from a bag of all Seats that refills only when empty; when the count is one short of a multiple of the Seat count, one bag, picked at random, leaves the opening Seat out. The opening Seat is never drawn for the game's last turn. Each count is a multiple of its Seat count or one short of one. After the scheduled Seat finishes its turn, including refill and Moon icon movement, the Moon switches market. Disabled once a market has closed. The Moonfall counter is the number of turns until this Round's Moonfall, the current one included, or null when the Round has none left. The server sends each client only the current Round's Moonfall, never later Rounds.
- **Market exhaustion**: reshuffle discard into deck when the deck is empty; if still short, the market shows fewer than 3; empty means closed.
- **AI**: Apprentice and Veteran are pure functions over the engine: given state and seat, they return one action from `legalActions`. Veteran evaluates each full-turn option with the projection helper. Takeover always uses Veteran.
- **Server**: one Colyseus room per Table. The room holds the authoritative engine state, validates every client message with `applyAction`, runs AI and Takeover seats, enforces the turn timer and the 30-second disconnect grace, and sends clients a view of the state that leaves out deck order and the seed.
- **Room code**: 6 characters, generated by the server, mapped to the room.
- **Client**: renders the server's state view and sends player actions; it may call the engine's projection helper locally for previews. Four screens: Home, Waiting room, Table, Final scores.
- **Language**: all UI strings in a Thai language file, none hard-coded. Fonts Noto Sans Thai (body) and Mitr (headings, card names) from Google Fonts.
- **Persistence**: Tables live only in server memory; a restart ends running games. No accounts.

## Testing Decisions

- A good test drives the system through its public seam and checks observable results (state, scores, rejected moves, messages), never internal helpers or data structures.
- **Rules engine** (primary seam): test-driven with Vitest through `createGame`, `legalActions`, `applyAction` and `finalScores`, using fixed seeds and small hand-built card sets so each rule is tested in isolation: placement adjacency and 3×3 limit, discounts (including "not on itself"), Bottled curse, Charm limits, Moon icons, Moonfall timing, market reshuffle and closing, every ability family, every scoring family, Treasury allocation, Charm points and tie-breaks.
- **AI**: tested through the engine seam: every chosen action is in `legalActions`; Veteran prefers a clearly better scoring move in a hand-built position; a full game of AI-only seats always reaches a valid final score.
- **Game server** (secondary seam): Colyseus test harness with simulated clients: join by Room code, host seat settings, start, illegal move rejection, deck order absent from client state, turn timer Takeover, disconnect Takeover and hand-back, rematch.
- **Client**: no unit tests; verified by playing in a real browser.
- **Balance simulation**: a script runs about 1,000 Veteran-vs-Veteran games through the engine and reports per-adventurer hire and win rates. It is a design tool, not a pass/fail test.
- Prior art: none in this repo yet; this spec establishes the patterns.

## Out of Scope

- User accounts, profiles, game history and rankings (backlog: `.scratch/backlog/issues/01-user-accounts.md`).
- English language file and language switching (backlog: `.scratch/backlog/issues/02-english-language-file.md`).
- Card illustrations; v1 cards use text and icons only.
- Phone layout; desktop first, tablet playable.
- Persisting Tables across server restarts, spectators, and chat.
- A four-phase Moon variant.

## Further Notes

- The reference game's card designs are not reused one for one (ADR 0002); the new set reuses only the scoring families.
- The balance simulation should run before the card set is considered final; expect several tuning passes.
