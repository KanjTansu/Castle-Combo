// Balance telemetry: Veteran-vs-Veteran games played through the engine, tallied per adventurer and per game.
// It only watches the games: the Veteran and the engine decide every move.
// Every field is a plain sum (score.min and score.max aside), so tallies of separate runs merge by adding.
import { aiAction, applyAction, createGame, finalScores, hireCost, nextRandom, SUITS, type AdventurerDef } from './index.ts';

// A hire's phase is the hiring Seat's own turn: 1–3 early, 4–6 mid, 7–9 late.
export interface PhaseTally {
  hired: number;
  // Hires whose owner won (a shared win counts), and the sum of those owners' final scores.
  wins: number;
  ownerScore: number;
}

export interface CardTally {
  // Turns in which it was face up in the Open market in front of the active Seat, and those in which that Seat could pay for it.
  seen: number;
  affordable: number;
  bottled: number;
  // Bottled curses taken although the Seat could have hired it.
  bottledAffordable: number;
  phases: [PhaseTally, PhaseTally, PhaseTally];
  // Over its hires: Silver paid, Silver and Charms its ability gave the hiring Seat, and the points it scored itself.
  paid: number;
  silverGained: number;
  charmsGained: number;
  points: number;
}

export interface GroupTally {
  seats: number;
  wins: number;
  score: number;
}

export interface Telemetry {
  seatCount: number;
  games: number;
  cards: Record<string, CardTally>;
  score: { sum: number; min: number; max: number };
  // Winning Seats (more than one on a shared win) and the sum of their scores.
  winners: number;
  winnerScore: number;
  leftoverSilver: number;
  leftoverCharms: number;
  // Charms spent to move the Moon or refresh the market; hires whose Moon icon moved the Moon; Bottled curses.
  moonMoves: number;
  refreshes: number;
  moonIconMoves: number;
  bottles: number;
  // Seats grouped by what their final Guild looks like. `suit:<Suit>` is the Suit it shows most (every tied Suit
  // counts), `market:<moonlit|daylight|even>` the market most of its face-up adventurers come from,
  // `bottles:<n>` its Bottled curses, `order:<n>` its place in turn order (1 opens the Round).
  groups: Record<string, GroupTally>;
}

const phase = (): PhaseTally => ({ hired: 0, wins: 0, ownerScore: 0 });

export function simulateTelemetry(run: { adventurers: AdventurerDef[]; games: number; seatCount: number; seed: number }): Telemetry {
  const def = new Map(run.adventurers.map((a) => [a.id, a]));
  const cards: Record<string, CardTally> = Object.fromEntries(
    run.adventurers.map((a) => [a.id, { seen: 0, affordable: 0, bottled: 0, bottledAffordable: 0, phases: [phase(), phase(), phase()], paid: 0, silverGained: 0, charmsGained: 0, points: 0 }]),
  );
  const t: Telemetry = {
    seatCount: run.seatCount, games: run.games, cards, score: { sum: 0, min: Infinity, max: -Infinity }, winners: 0, winnerScore: 0,
    leftoverSilver: 0, leftoverCharms: 0, moonMoves: 0, refreshes: 0, moonIconMoves: 0, bottles: 0, groups: {},
  };
  let rng = run.seed | 0;
  for (let game = 0; game < run.games; game++) {
    let r: number;
    [r, rng] = nextRandom(rng);
    let state = createGame({ seatCount: run.seatCount, adventurers: run.adventurers }, Math.floor(r * 2 ** 32));
    const hires: { id: string; seat: number; phase: number }[] = [];
    // What the active Seat has had in front of it this turn (the market after a Moon move included): id → affordable.
    const seen = new Map<string, boolean>();
    while (state.phase === 'playing') {
      const seat = state.activeSeat;
      const me = state.seats[seat];
      for (const id of state.markets[state.moon].faceUp) seen.set(id, hireCost(state.adventurers, me.guild, id) <= me.silver);
      const action = aiAction('veteran', state, seat);
      const result = action && applyAction(state, seat, action);
      if (!result?.ok) throw new Error(`game ${game + 1} of seed ${run.seed} cannot finish: the Veteran has no legal action`);
      if ('adventurerId' in action!) {
        for (const [id, affordable] of seen) {
          cards[id].seen++;
          if (affordable) cards[id].affordable++;
        }
        const card = cards[action.adventurerId];
        if (action.type === 'bottle') {
          t.bottles++;
          card.bottled++;
          if (seen.get(action.adventurerId)) card.bottledAffordable++;
        } else {
          const paid = hireCost(state.adventurers, me.guild, action.adventurerId);
          const after = result.state.seats[seat];
          card.paid += paid;
          card.silverGained += after.silver - me.silver + paid;
          card.charmsGained += after.charms - me.charms;
          const moon = def.get(action.adventurerId)!.moon;
          if (moon && moon !== state.moon) t.moonIconMoves++;
          hires.push({ id: action.adventurerId, seat, phase: Math.floor(me.guild.length / 3) });
        }
        seen.clear();
      } else if (action!.type === 'moveMoon') t.moonMoves++;
      else t.refreshes++;
      state = result.state;
    }
    const scores = finalScores(state);
    for (const h of hires) {
      const p = cards[h.id].phases[h.phase];
      p.hired++;
      p.wins += Number(scores[h.seat].winner);
      p.ownerScore += scores[h.seat].total;
      cards[h.id].points += scores[h.seat].adventurers.find((a) => a.adventurerId === h.id)!.points;
    }
    state.seats.forEach((seat, i) => {
      const s = scores[i];
      t.score.sum += s.total;
      t.score.min = Math.min(t.score.min, s.total);
      t.score.max = Math.max(t.score.max, s.total);
      t.winners += Number(s.winner);
      if (s.winner) t.winnerScore += s.total;
      t.leftoverSilver += seat.silver;
      t.leftoverCharms += seat.charms;
      const faceUp = seat.guild.filter((p) => !p.bottled).map((p) => def.get(p.adventurerId)!);
      const suitCounts = SUITS.map((suit) => faceUp.reduce((n, a) => n + (a.suits?.filter((x) => x === suit).length ?? 0), 0));
      const moonlit = faceUp.filter((a) => a.market === 'moonlit').length;
      const keys = [
        ...SUITS.filter((_, k) => suitCounts[k] > 0 && suitCounts[k] === Math.max(...suitCounts)).map((suit) => `suit:${suit}`),
        `market:${moonlit * 2 > faceUp.length ? 'moonlit' : moonlit * 2 < faceUp.length ? 'daylight' : 'even'}`,
        `bottles:${seat.guild.length - faceUp.length}`,
        `order:${((i - state.firstSeat + run.seatCount) % run.seatCount) + 1}`,
      ];
      for (const key of keys) {
        const g = (t.groups[key] ??= { seats: 0, wins: 0, score: 0 });
        g.seats++;
        g.wins += Number(s.winner);
        g.score += s.total;
      }
    });
  }
  return t;
}

// Adds tally `b` into tally `a` (same seatCount): every number is summed, min and max are kept.
export function mergeTelemetry<T>(a: T, b: T): T {
  if (typeof a === 'number') return (a + (b as number)) as T;
  const out = { ...a } as Record<string, unknown>;
  for (const [key, value] of Object.entries(b as Record<string, unknown>))
    out[key] =
      key === 'seatCount' ? value
      : key === 'min' ? Math.min(value as number, (out[key] as number) ?? Infinity)
      : key === 'max' ? Math.max(value as number, (out[key] as number) ?? -Infinity)
      : key in out ? mergeTelemetry(out[key], value)
      : value;
  return out as T;
}
