# 09: Waiting room and host settings

**What to build:** After creating a Table, the host sees 2–5 Seats, can close a Seat and set the turn timer (off, 60 s or 120 s), and starts the game once at least 2 Seats are filled. Other players see these settings live and can leave, freeing their Seat. Joining a missing, full or already started Table shows a Thai error.

**Blocked by:** 01

**Status:** done

- [x] Up to 5 Seats; the host can close Seats and set the turn timer
- [x] Start is only possible with 2 or more filled Seats
- [x] Settings update live for everyone in the waiting room
- [x] Leaving frees the Seat
- [x] Missing, full and started Tables give clear Thai errors

## Comments

Built on branch `claude/waiting-room-09-1adbaf`. Notes for later tickets:

- Room messages: host-only `setSeat {seat, status: 'open'|'closed'}`, `setTurnTimer {seconds: 0|60|120}`, `start`; refusals come back as `rejected` with `not-host`, `illegal-setting` or `not-enough-seats`.
- `TableView` gains `seats[].status`, `host` and `turnTimer`. On `start` the room keeps only the filled Seats, so `seats` matches game Seat order.
- Joins are refused in `onJoin` with `table-started` or `table-full`; `maxClients` is one more than the Seat count so a late joiner reaches that check. The client maps these errors and Colyseus's `not found`/`is locked` to Thai messages in `joinErrorText` (`App.tsx`).
- Decision not in the spec: when the host leaves, host passes to the next human Seat in Seat order.
- Ticket 10 adds the AI statuses to `SeatStatus` (`view.ts`, marked `shortcut:`); ticket 11 uses `turnTimer`.
