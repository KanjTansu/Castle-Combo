# 06: Adventurer abilities

**What to build:** When an adventurer is placed, its ability is applied immediately, counting itself. Abilities are read from the card data, not coded per card: gain Silver or Charms per matching thing in the Guild, gains for one chosen neighbor, gains for all opponents, and market discounts. When an ability names one neighbor, the player chooses the Seat before or after them. A small sample card set exercises every ability family.

**Blocked by:** 02, 03

**Status:** ready-for-agent

- [ ] Every ability family in the spec resolves correctly through applyAction, counting the placed adventurer
- [ ] Neighbor abilities ask the active player to choose before or after; with 2 seats both are the same opponent
- [ ] Opponent abilities reach every other Seat
- [ ] No ability logic is written per card; all come from data
