# Night Bazaar

An online tableau-building card game for a browser: each player hires 9 adventurers from two night markets and arranges them in a 3×3 guild to score points. Shown in Thai as ตลาดราตรี.

## Table

**Seat**:
One player position at a game table, filled by a human or an AI.
_Avoid_: Slot, player slot

**Host**:
The human who opens a table and decides which empty seats AI players fill.
_Avoid_: Owner, admin

**Table**:
One game being played, from the host opening it to the final scores.
_Avoid_: Room, match, lobby

**Room code**:
The 6-character code friends type to join a host's table.
_Avoid_: Invite code, game ID

**Takeover**:
An AI playing a human's seat while that human is disconnected or out of turn time. A takeover for turn time lasts that one turn; a takeover for a disconnect lasts until the human reconnects. Shown in Thai as AI เล่นแทน.
_Avoid_: Bot replacement, auto-play

**Apprentice**:
The easier AI level, which plays legal moves while avoiding obvious blunders. Shown in Thai as มือใหม่.
_Avoid_: Easy bot

**Veteran**:
The stronger AI level, which picks the move with the best projected score. When even that move leaves it behind the leading Seat, it also counts a quarter of the points each placement takes from that Seat's best placement in the Open market. It also plays every Takeover. Shown in Thai as ทหารผ่านศึก.
_Avoid_: Merchant, hard bot

**Projected score**:
The score a seat would have if the game ended now. Shown in Thai as คะแนนคาดการณ์.
_Avoid_: Expected score, estimate, forecast

**Rematch**:
A new game at the same table with the same seats, AI levels and turn timer, started by the host from the final scores. Shown in Thai as เล่นอีกครั้ง.
_Avoid_: Replay, restart, new round

**Round**:
One turn taken by every seat, in seat order.
_Avoid_: Cycle, lap

**Opening Seat**:
The seat, chosen at random when the game starts, that takes the first turn of every round.
_Avoid_: First player, starting player, dealer

## Markets

**Moonlit Stalls**:
The market of rarer adventurers, with its own deck and three face-up cards. Shown in Thai as แผงจันทรา.
_Avoid_: Castle, top row

**Daylight Stalls**:
The market of common adventurers, with its own deck and three face-up cards. Shown in Thai as แผงสุริยัน.
_Avoid_: Village, bottom row

**Moon**:
The single token that marks which market is open for buying. Shown in Thai as พระจันทร์.
_Avoid_: Messenger, pawn, cursor

**Moonfall**:
The Moon's automatic switch to the other market after one seat's turn. It happens a set number of times per game, at most once per round, and is announced at the start of its round. The seat that plays next opens its turn at the switched market: every other seat is that seat equally often, and the opening seat as often or once less, depending on the number of seats. Shown in Thai as เดือนลับ.
_Avoid_: Auto-move, moon phase, tide

**Open market**:
The market the Moon currently sits at; the only one a seat may buy from.
_Avoid_: Active row, current market

## Resources

**Silver**:
The currency spent to hire adventurers. Shown in Thai as เหรียญเงิน.
_Avoid_: Gold, coins, money

**Charm**:
A token spent (at most one per turn) to move the Moon or refresh the open market, worth 1 point at game end. Shown in Thai as เครื่องราง.
_Avoid_: Key, token

## Guild

**Adventurer**:
A card hired from a market, with a cost, an immediate ability and an end-game scoring condition. Shown in Thai as นักผจญภัย.
_Avoid_: Merchant, character, card (when meaning a hired adventurer)

**Ability**:
What an adventurer does once, at the moment it is hired face up: it gives Silver or Charms, or puts Silver from the supply on the Treasuries in its Guild. A gain can be counted per adventurer in the hiring Seat's Guild or in the Guild of one neighbor (the Seat before or after it, chosen when hiring), and an ability can offer two gains joined by OR, of which the hiring Seat picks one. Printed on the top half of the card. Shown in Thai as ความสามารถ.
_Avoid_: Effect, power, scoring (when meaning the immediate gain)

**Scoring condition**:
How an adventurer earns points at game end, printed on the bottom half of the card. A scoring condition that counts cards always names which ones: a Suit, a market, distinct Suits, a printed cost limit, adventurers with a discount, or Bottled curses; none counts every adventurer. A scoring condition can also depend on the adventurer's own Position. Shown in Thai as เงื่อนไขแต้ม.
_Avoid_: Ability (when meaning end-game points), objective

**Guild**:
A player's 3×3 grid of adventurers. Shown in Thai as กิลด์.
_Avoid_: Shelf, tableau, board, grid

**Bottled curse**:
An adventurer placed face down for free, giving 6 Silver and 2 Charms but no ability, suit or points. Shown in Thai as ขวดต้องสาป.
_Avoid_: Face-down card, flipped card

**Suit**:
One of six trades an adventurer belongs to: Seers (โหราจารย์), Alchemists (นักปรุงธาตุ) and Enchanters (นักร่ายมนตร์), mostly in the Moonlit Stalls; Hunters (นักล่า), Mercenaries (ทหารรับจ้าง) and Smiths (ช่างตีเหล็ก), mostly in the Daylight Stalls. An adventurer may show one Suit twice (a **doubled Suit**): it counts twice wherever Suits are counted (per Suit, Suit sets, abilities per Suit) and once wherever only presence matters (distinct and missing Suits).
_Avoid_: Shield, type, faction, profession

**Cross**:
An adventurer's row and column in its Guild taken together, with the adventurer itself counted once.
_Avoid_: Plus, row-and-column

**Position**:
Where an adventurer sits in its finished 3×3 Guild: the top, middle or bottom row, the left, center or right column, a corner, or an edge (the middle cell of a side). A row or column Position is known only once the Guild spans all three rows or columns. Shown in Thai as ตำแหน่ง.
_Avoid_: Spot (the place a card can be put this turn), cell, slot

**Treasury**:
A scoring condition that holds Silver on an adventurer, up to its printed capacity, and scores its printed points for each Silver held. An ability can put Silver from the supply on it during the game: that Silver is locked, so it cannot pay for a hire and does not count for the tie-break. At game end, leftover Silver fills the room that is left, the Treasury with the most points per Silver first; that Silver still counts for the tie-break. Shown in Thai as คลัง.
_Avoid_: Purse, Vial
