// The balance simulation command: npm run simulate -- --games 1000 --seats 4 --seed 1
import { parseArgs } from 'node:util';
import { ADVENTURERS } from './data/adventurers.ts';
import { simulateBalance } from './simulate.ts';

const { values } = parseArgs({
  options: { games: { type: 'string', default: '1000' }, seats: { type: 'string', default: '4' }, seed: { type: 'string', default: '1' } },
});
const [games, seatCount, seed] = [values.games, values.seats, values.seed].map(Number);
if (!Number.isInteger(games) || games < 1 || !Number.isInteger(seatCount) || seatCount < 2 || seatCount > 5 || !Number.isInteger(seed)) {
  console.error('Usage: npm run simulate -- --games <1 or more> --seats <2-5> --seed <integer>');
  process.exit(1);
}

const started = performance.now();
const report = simulateBalance({ adventurers: ADVENTURERS, games, seatCount, seed });
const seconds = ((performance.now() - started) / 1000).toFixed(1);

const percent = (rate: number | null) => (rate === null ? '-' : `${(rate * 100).toFixed(1)}%`);
console.log(`Balance simulation: ${games} Veteran-vs-Veteran games, ${seatCount} seats, seed ${seed} (${seconds}s)`);
console.log('offered  = games in which the adventurer was face up in a market at any point');
console.log('hired    = games in which a Seat hired it face up; bottled = games in which it was taken as a Bottled curse');
console.log('hire rate = hired / offered');
console.log(`win rate  = hires whose owner won (shared wins count) / hired; a neutral adventurer sits near ${percent(1 / seatCount)}`);
console.log('Sorted by hire rate, highest first.\n');
console.log(['adventurer'.padEnd(12), ...['offered', 'hired', 'bottled', 'hire rate', 'wins', 'win rate'].map((h) => h.padStart(9))].join(' '));
for (const a of report.adventurers.toSorted((x, y) => (y.hireRate ?? -1) - (x.hireRate ?? -1)))
  console.log([a.adventurerId.padEnd(12), ...[a.offered, a.hired, a.bottled, percent(a.hireRate), a.wins, percent(a.winRate)].map((v) => String(v).padStart(9))].join(' '));
