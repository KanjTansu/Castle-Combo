# 18: Neighbor-Guild and choice abilities

**What to build:** Two ability families from the reference rulebook that Night Bazaar lacks, checked against the reference Spy and Blacksmith cards. The rulebook says an ability that mentions a neighbor counts cards in that neighbor's tableau and the hiring player gains; Night Bazaar only has "the neighbor gains a fixed amount". The existing neighbor-gain family stays (user decision, 2026-12-10); the two new families are added beside it and three of the five neighbor adventurers are redesigned to use them.

**Blocked by:** 06, 13

**Status:** done

## Confirmed behavior

- **Neighbor-Guild count** (Spy): the hiring Seat gains Silver or Charms per matching adventurer in the Guild of one neighbor it chooses (the Seat before or after it), counted when the ability applies. A Bottled curse in that Guild counts only as a Bottled curse. One ability can mix a part that counts the hiring Seat's own Guild with a part that counts the neighbor's.
- **Choice** (Blacksmith): an ability can offer two gains joined by OR. The hiring Seat picks exactly one when it hires. Both options on a choice ability count the same chosen neighbor's Guild.
- **Neighbor gain** (existing): unchanged. The chosen neighbor gains a fixed amount.
- An adventurer uses one neighbor choice for its whole ability, so `neighbor: 'before' | 'after'` on the hire action still covers every case.
- With two Seats, before and after are the same Seat; both actions stay legal, as today.
- A Bottled curse still applies no ability and needs no neighbor or choice.

## Checklist

- [x] Engine: an effect can count the chosen neighbor's Guild instead of the hiring Seat's (suggested: `of: 'neighbor'` on `Effect`, used with `per`), driven by tests through `legalActions` and `applyAction`
- [x] Engine: an ability entry can be a choice of two effects (suggested: `{ or: [Effect, Effect] }`), with the pick on the hire action (suggested: `choice: 0 | 1`); `legalActions` lists one hire per neighbor and per choice, and `applyAction` rejects a hire that lacks a needed pick
- [x] `previewPlacement`, the Apprentice and the Veteran handle the new actions with no card-specific code
- [x] Client: the card text (Thai) reads correctly for both families, and the hire controls let the player pick the neighbor and the OR option before confirming
- [x] Data: redesign three adventurers; keep `moonlit-30` and `daylight-01` as neighbor gains, so the Daylight Stalls still hold at most two adventurers that name a neighbor
  - `moonlit-09`: 1 Silver per Enchanter in your Guild, and 1 Charm per Seer in one neighbor's Guild
  - `moonlit-23`: 1 Silver per Alchemist OR 1 Charm per Smith, in one neighbor's Guild
  - `daylight-31`: 1 Silver per Hunter in one neighbor's Guild
- [x] Run the balance simulation and retune the three adventurers' values if it flags them
- [x] Full test suite is green

## Doc changes

Made on this branch: no other open branch touches these files (checked against `origin/main` on 2026-12-10).

- `GLOSSARY.md`, **Ability**: add that an ability can count one neighbor's Guild, and can offer a choice of two gains.
- `spec.md` story 24: the neighbor choice covers both "the neighbor gains" and "count the neighbor's Guild"; add a story for picking one side of an OR ability.
- `spec.md` "Abilities and scoring as data": add the neighbor-Guild count and choice families.
- `spec.md` "Counting rules": replace "an ability that gains per something counts the hiring player's Guild" with: it counts the hiring Seat's Guild unless the ability names a neighbor's Guild.

## Comments

Reference check, 2026-12-10: the rulebook (`castle_combo_rules_en.pdf`, "Apply the card's ability") says "Whenever an ability mentions a neighbor, you choose either the player directly to your left's tableau, or the player to your right's." Spy reads "1 Gold per [shield] (own tableau); 1 Key per [shield] of one neighbor". Blacksmith reads "1 Gold per [shield] OR 1 Key per [shield], of one neighbor"; the user confirmed this reading.

The three redesigns are first-pass balance values. A Charm per Suit in a full neighbor Guild can reach 5 or more points late in the game, so watch `moonlit-09` and `moonlit-23` in the simulation.

Built on 2026-12-10. The engine uses `of: 'neighbor'` and `or: 0 | 1` on `Effect`, `choice` on the hire action, and exports `needsNeighbor` and `needsChoice`. The hire controls preselect the neighbor after you and the first OR side; the spot preview follows the current pick. Balance simulation (300 Veteran games, 4 seats, seed 1; win rates across the set run 13% to 50%, neutral 25%): `moonlit-09` 31.7%, `moonlit-23` 21.0%, `daylight-31` 15.6% (21.1% over 1000 games). No value was retuned.
