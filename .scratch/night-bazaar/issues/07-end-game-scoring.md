# 07: End-game scoring and final scores

**What to build:** The game ends when every Seat has 9 adventurers. Leftover Silver is stored on Vials up to their capacity, every scoring condition is evaluated against the player's own Guild, each remaining Charm is worth 1 point, and ties go to the most leftover Silver, then shared. The Final scores screen shows each Seat's total with a per-adventurer breakdown and the winner.

**Blocked by:** 02, 03

**Status:** ready-for-agent

- [ ] The game ends exactly when every Seat has 9 adventurers
- [ ] Every scoring family in the spec (per suit, distinct suits, row, column, cross, missing suit, sets and pairs, Vials) scores correctly through finalScores
- [ ] Bottled curses score nothing and provide no suit
- [ ] Charms score 1 each; ties break on leftover Silver, then are shared
- [ ] The Final scores screen shows the per-adventurer breakdown and the winner
