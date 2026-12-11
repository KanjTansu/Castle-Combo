// Throwaway measurement harness for the opening Seat investigation. Not part of the game.
// node sim.ts --seats 4 --games 2000 --seed0 1 --ai veteran --block 0.25 --out file.jsonl
// --ai takes one level, or one per place in turn order (place 1 opens the Round): veteran,apprentice,...
// Positions in the output are places in turn order: index 0 is the opening Seat.
import { writeFileSync } from 'node:fs';
import {
  ADVENTURERS, aiAction, applyAction, createGame, finalScores, hireCost, legalActions, previewPlacement, projectedScores,
  type Action, type GameState, type PlaceAction,
} from '../../packages/engine/src/index.ts';

const args: Record<string, string> = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const seats = Number(args.seats ?? 4);
const games = Number(args.games ?? 200);
const seed0 = Number(args.seed0 ?? 1);
const levels = (args.ai ?? 'veteran').split(',');
const blockWeight = Number(args.block ?? 0.25);
// leader: who a trailing Veteran blocks. score = engine rule (highest projected score now);
// fair = highest projected score, but a Seat that has placed one more adventurer than the blocker is valued
//        before its latest placement (same number of placements for everyone);
const leaderMode = args.leader ?? 'score';
// tweak: state edits after createGame, for rule experiments. e.g. "silver0=2" gives the opening Seat 2 more Silver,
// "charms0=1", "moon=moonlit" starts the Moon at the Moonlit Stalls, "nomoonfall" removes every Moonfall.
const tweaks = (args.tweak ?? '').split(',').filter(Boolean);
const check = args.check === '1'; // assert the local Veteran copy picks what the engine's Veteran picks

interface Option { action: PlaceAction; score: number; scoreChange: number; silver: number }
function placements(state: GameState, seat: number): Option[] {
  return legalActions(state, seat)
    .filter((a): a is PlaceAction => 'adventurerId' in a)
    .map((action) => {
      const preview = previewPlacement(state, seat, action);
      const cost = action.type === 'hire' ? hireCost(state.adventurers, state.seats[seat].guild, action.adventurerId) : 0;
      return { action, score: preview.projectedScore, scoreChange: preview.scoreChange, silver: state.seats[seat].silver + preview.silver - cost };
    });
}
const rank = (o: Option) => [o.score, Number(o.action.type === 'hire'), o.silver];
const better = (a: Option, b: Option) => {
  const [x, y] = [rank(a), rank(b)];
  const i = x.findIndex((v, k) => v !== y[k]);
  return i >= 0 && x[i] > y[i];
};
const best = (options: Option[]) => options.reduce<Option | undefined>((top, o) => (!top || better(o, top) ? o : top), undefined);

// Copy of veteranAction in packages/engine/src/ai.ts with the block weight as a parameter and diagnostics returned.
// prev: each Seat's projected score before its latest placement (for --leader fair).
function veteran(state: GameState, seat: number, w: number, prev: number[]) {
  const moved = applyAction(state, seat, { type: 'moveMoon' });
  const [stays, moves] = [placements(state, seat), moved.ok ? placements(moved.state, seat) : []];
  let scores = projectedScores(state);
  if (leaderMode === 'fair') {
    const mine = state.seats[seat].guild.length;
    scores = scores.map((s, i) => (state.seats[i].guild.length > mine ? prev[i] : s));
  }
  const leader = scores.reduce((top, s, i) => (i !== seat && (top < 0 || s > scores[top]) ? i : top), -1);
  const trailing = Math.max(...[...stays, ...moves].map((o) => o.score)) < scores[leader];
  const decide = (weight: number): Action | null => {
    const blocking = (s: GameState, options: Option[]): Option[] => {
      if (!trailing || weight === 0) return options;
      const theirs = placements({ ...s, activeSeat: leader }, leader);
      const top = (os: Option[]) => Math.max(scores[leader], ...os.map((o) => o.score));
      return options.map((o) => ({ ...o, score: o.score + weight * (top(theirs) - top(theirs.filter((t) => t.action.adventurerId !== o.action.adventurerId))) }));
    };
    const stay = best(blocking(state, stays));
    const move = moved.ok ? best(blocking(moved.state, moves)) : undefined;
    if (move && (!stay || better(move, stay))) return { type: 'moveMoon' };
    return stay?.action ?? legalActions(state, seat)[0] ?? null;
  };
  const action = decide(w);
  const plain = w === 0 ? action : decide(0);
  return {
    action, leader, trailing, changed: JSON.stringify(action) !== JSON.stringify(plain),
    bestStay: Math.max(-99, ...stays.map((o) => o.scoreChange)), // best projected-score gain in the Open market
    bestMove: Math.max(-99, ...moves.map((o) => o.scoreChange)) - 1, // same after paying a Charm to move the Moon
  };
}

const ROUNDS = 9;
const lines: string[] = [];
for (let g = 0; g < games; g++) {
  const seed = seed0 + g;
  let state = createGame({ seatCount: seats, adventurers: ADVENTURERS }, seed);
  const first = state.firstSeat;
  const place = (seat: number) => (seat - first + seats) % seats;
  for (const t of tweaks) {
    const [k, v] = t.split('=');
    if (k === 'silver0') state.seats[first].silver += Number(v);
    else if (k === 'charms0') state.seats[first].charms += Number(v);
    else if (k === 'moon') state.moon = v as 'moonlit' | 'daylight';
    else if (k === 'nomoonfall') { state.moonfallAfter = null; state.moonfallSchedule = state.moonfallSchedule.map(() => null); }
    else throw new Error(`unknown tweak ${t}`);
  }
  const zero = () => Array(ROUNDS).fill(0);
  const P = Array.from({ length: seats }, () => ({
    score: 0, win: 0, charms: 0, silver: 0, bottles: 0, moonMoves: 0, paid: 0, moonlit: 0,
    giftSilver: 0, giftCharms: 0, // received from other Seats' abilities
    trailing: zero(), changed: zero(), // per Round: was trailing; blocking changed its action
    targeted: zero(), hit: zero(), // per Round (of the blocker's turn): named leader by a trailing Seat; that Seat's action changed
    hitBy: Array(seats).fill(0), // by the blocker's place in turn order
    after: zero(), // projected score after its own placement in that Round
    silverStart: zero(), bestStay: zero(), bestMove: zero(), gain: zero(), openMoonlit: zero(), afford: zero(),
  }));
  const prev = Array(seats).fill(0);
  while (state.phase !== 'ended') {
    const seat = state.activeSeat;
    const p = place(seat);
    const me = P[p];
    const round = state.seats[seat].guild.length;
    const level = levels[p % levels.length];
    let action: Action | null;
    if (!state.charmSpent) {
      me.silverStart[round] = state.seats[seat].silver;
      me.openMoonlit[round] = Number(state.moon === 'moonlit');
      me.afford[round] = state.markets[state.moon].faceUp.filter((id) => hireCost(state.adventurers, state.seats[seat].guild, id) <= state.seats[seat].silver).length;
    }
    if (level === 'veteran') {
      const d = veteran(state, seat, blockWeight, prev);
      action = d.action;
      if (check && JSON.stringify(action) !== JSON.stringify(aiAction('veteran', state, seat))) throw new Error(`local Veteran differs from the engine's at seed ${seed}`);
      if (!state.charmSpent) {
        me.bestStay[round] = d.bestStay;
        me.bestMove[round] = d.bestMove;
        if (d.trailing) {
          me.trailing[round] = 1;
          P[place(d.leader)].targeted[round]++;
        }
      }
      // counted on the placement that ends the turn, or on the Moon move blocking caused
      if (d.changed) {
        if (!me.changed[round]) { P[place(d.leader)].hit[round]++; P[place(d.leader)].hitBy[p]++; }
        me.changed[round] = 1;
      }
    } else action = aiAction('apprentice', state, seat);
    const before = state;
    const scoreBefore = projectedScores(state)[seat];
    const result = applyAction(state, seat, action!);
    if (!result.ok) throw new Error('illegal action');
    state = result.state;
    if (action!.type === 'moveMoon' || action!.type === 'refreshMarket') { me.moonMoves++; continue; }
    const a = action as PlaceAction;
    const def = state.adventurers.find((x) => x.id === a.adventurerId)!;
    if (a.type === 'bottle') me.bottles++;
    else { me.paid += hireCost(before.adventurers, before.seats[seat].guild, a.adventurerId); me.moonlit += Number(def.market === 'moonlit'); }
    for (let i = 0; i < seats; i++) if (i !== seat) {
      P[place(i)].giftSilver += state.seats[i].silver - before.seats[i].silver;
      P[place(i)].giftCharms += state.seats[i].charms - before.seats[i].charms;
    }
    prev[seat] = scoreBefore;
    me.after[round] = projectedScores(state)[seat];
    me.gain[round] = me.after[round] - scoreBefore + (before.charmSpent ? 1 : 0) * 0; // gain of the placement itself; the Charm spent to move the Moon is already gone from scoreBefore
  }
  for (const s of finalScores(state)) {
    const me = P[place(s.seat)];
    me.score = s.total; me.charms = s.charms; me.silver = s.silver;
  }
  const winners = finalScores(state).filter((s) => s.winner);
  for (const s of winners) P[place(s.seat)].win = 1 / winners.length;
  lines.push(JSON.stringify({ seed, P }));
}
writeFileSync(args.out ?? 'out.jsonl', lines.join('\n') + '\n');
