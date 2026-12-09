// The balance simulation: Veteran-vs-Veteran games played through the engine, counted per adventurer.
import { aiAction, applyAction, createGame, finalScores, nextRandom, type AdventurerDef } from './index.ts';

export interface AdventurerStats {
  adventurerId: string;
  // Games in which the adventurer was face up in a market at any point.
  offered: number;
  // Games in which a Seat hired it face up.
  hired: number;
  // Games in which a Seat took it as a Bottled curse.
  bottled: number;
  // Games in which the Seat that hired it won (a shared win counts).
  wins: number;
  // hired / offered: how often it is hired when a Seat could have hired it. null when never offered.
  hireRate: number | null;
  // wins / hired: how often its owner wins. null when never hired. A neutral adventurer sits near 1 / seatCount.
  winRate: number | null;
}

export interface BalanceReport {
  games: number;
  seatCount: number;
  seed: number;
  adventurers: AdventurerStats[];
}

export function simulateBalance(run: { adventurers: AdventurerDef[]; games: number; seatCount: number; seed: number }): BalanceReport {
  const stats = new Map(run.adventurers.map((a) => [a.id, { adventurerId: a.id, offered: 0, hired: 0, bottled: 0, wins: 0 }]));
  let rng = run.seed | 0;
  for (let game = 0; game < run.games; game++) {
    // Each game's seed is the run's next random value, so one seed replays the whole run.
    let r: number;
    [r, rng] = nextRandom(rng);
    let state = createGame({ seatCount: run.seatCount, adventurers: run.adventurers }, Math.floor(r * 2 ** 32));
    const offered = new Set<string>();
    const reveal = () => Object.values(state.markets).forEach((m) => m.faceUp.forEach((id) => offered.add(id)));
    reveal();
    while (state.phase === 'playing') {
      const action = aiAction('veteran', state, state.activeSeat);
      const result = action && applyAction(state, state.activeSeat, action);
      if (!result?.ok) throw new Error(`game ${game + 1} of seed ${run.seed} cannot finish: the Veteran has no legal action`);
      state = result.state;
      reveal();
    }
    for (const id of offered) stats.get(id)!.offered++;
    const scores = finalScores(state);
    state.seats.forEach((seat, i) => {
      for (const p of seat.guild) {
        const s = stats.get(p.adventurerId)!;
        if (p.bottled) s.bottled++;
        else {
          s.hired++;
          if (scores[i].winner) s.wins++;
        }
      }
    });
  }
  return {
    games: run.games,
    seatCount: run.seatCount,
    seed: run.seed,
    adventurers: [...stats.values()].map((s) => ({ ...s, hireRate: s.offered ? s.hired / s.offered : null, winRate: s.hired ? s.wins / s.hired : null })),
  };
}
