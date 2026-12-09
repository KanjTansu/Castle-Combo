# 03: Guild placement rules

**What to build:** When placing an adventurer, only legal spots are offered: after the first, every adventurer must be orthogonally adjacent to one already in the Guild, and the Guild may never be wider or taller than 3. Legal spots are highlighted on screen.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] The first adventurer may go anywhere
- [ ] Non-adjacent spots are not in legalActions
- [ ] Spots that would make a fourth row or column are not in legalActions
- [ ] After 9 placements every Guild is a full 3×3 grid
- [ ] Legal spots are highlighted when an adventurer is chosen
