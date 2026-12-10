# About 10 Silver per Seat scores nothing at game end

Status: needs-triage

Found by the balance simulation on 2026-12-10 (`.scratch/balance-dashboard-v2.html`, card data v0.26.0, 10,080 Veteran-vs-Veteran games).

A Seat ends with 9.8 Silver in hand on average. Silver in hand only breaks ties (and fills Treasuries, when the Guild has room). For scale: a Silver spent on a hire buys 2.57 points on average, and a Seat starts with 15.

## To decide

Is this acceptable? Options, each a rule or data change that needs grilling first:

- Leave it: leftover Silver is the price of flexibility.
- Lower the Silver that abilities give, or `STARTING_SILVER` in `packages/engine/src/data/rules.ts`.
- Give leftover Silver a small score (for example 1 point per 5 Silver). The tie-break would need a new rule.

## Caveat

The Veteran maximises projected score each turn and never saves for a later hire, so a human may end with less.
