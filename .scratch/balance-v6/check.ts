// Checks that the block-0 Veteran is the engine's Veteran with only the weight changed:
// node --import ./.scratch/balance-v6/block-hook.mjs .scratch/balance-v6/check.ts [games per Table size]
// Games are played by the block-0 Veteran; on every turn its action is compared with the shipped aiAction('veteran').
// The two may differ only on a turn where the Seat is trailing (the only case in which the shipped Veteran blocks).
import assert from 'node:assert/strict';
import { ADVENTURERS, aiAction, applyAction, createGame, legalActions, previewPlacement, projectedScores, type GameState, type PlaceAction } from '../../packages/engine/src/index.ts';
// @ts-expect-error the query makes the hook load a second copy of ai.ts with BLOCK_WEIGHT = 0
import { aiAction as block0 } from '../../packages/engine/src/ai.ts?block0';

const best = (state: GameState, seat: number) =>
  Math.max(...legalActions(state, seat).filter((a): a is PlaceAction => 'adventurerId' in a).map((a) => previewPlacement(state, seat, a).projectedScore));
const trailing = (state: GameState, seat: number) => {
  const moved = applyAction(state, seat, { type: 'moveMoon' });
  const scores = projectedScores(state);
  return Math.max(best(state, seat), moved.ok ? best(moved.state, seat) : -Infinity) < Math.max(...scores.filter((_, i) => i !== seat));
};

const games = Number(process.argv[2] ?? 25);
for (const seatCount of [2, 3, 4, 5]) {
  let [turns, trailed, differed] = [0, 0, 0];
  for (let seed = 1; seed <= games; seed++) {
    let state = createGame({ seatCount, adventurers: ADVENTURERS }, seed);
    while (state.phase === 'playing') {
      const seat = state.activeSeat;
      const [mine, shipped] = [block0('veteran', state, seat), aiAction('veteran', state, seat)];
      const same = JSON.stringify(mine) === JSON.stringify(shipped);
      const behind = trailing(state, seat);
      assert(same || behind, `differs on a turn where the Seat is not trailing (${seatCount} Seats, seed ${seed})`);
      turns++;
      trailed += Number(behind);
      differed += Number(!same);
      const result = applyAction(state, seat, mine);
      assert(result.ok);
      state = result.state;
    }
  }
  assert(differed > 0, 'the two Veterans never differed: is the hook loaded?');
  console.log(`${seatCount} Seats, ${games} games: ${turns} decisions, ${trailed} trailing, ${differed} where blocking changes the action, 0 differences when not trailing`);
}
