# 11: Turn timer and Takeover

**What to build:** When a player's turn timer runs out, or they stay disconnected for 30 seconds, a Veteran AI takes over their Seat and keeps playing. When they reconnect, the Seat is handed back. Seats under Takeover are marked on every screen.

**Blocked by:** 10

**Status:** done

- [x] A turn timer expiry makes the AI play that turn
- [x] A 30-second disconnect starts Takeover; reconnecting hands the Seat back
- [x] Seats under Takeover are visibly marked
- [x] Covered by server tests with simulated clients
