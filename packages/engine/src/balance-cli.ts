// The balance dashboard command: npm run balance -- --games 3360 --seed 1
// Plays --games Veteran-vs-Veteran games at each of 2, 3 and 4 Seats on worker threads, then writes
// .scratch/balance-data<suffix>.json, .scratch/balance-metrics<suffix>.csv and .scratch/balance-dashboard<suffix>.html.
// --from <balance-data.json> skips the games and rebuilds the CSV and the dashboard from that file's raw tallies.
import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { ADVENTURERS } from './data/adventurers.ts';
import { SUITS, type Market } from './index.ts';
import { mergeTelemetry, simulateTelemetry, type GroupTally, type Telemetry } from './telemetry.ts';

const SEAT_COUNTS = [2, 3, 4];
// Fixed, so a seed gives the same report on any machine: each chunk is one worker with its own seed.
const CHUNKS = 8;

if (!isMainThread) {
  parentPort!.postMessage(simulateTelemetry({ adventurers: ADVENTURERS, ...workerData }));
} else {
  const { values } = parseArgs({
    options: { games: { type: 'string', default: '3360' }, seed: { type: 'string', default: '1' }, suffix: { type: 'string', default: '' }, from: { type: 'string' } },
  });
  const [games, seed] = [values.games, values.seed].map(Number);
  if (!Number.isInteger(games) || games < CHUNKS || !Number.isInteger(seed)) {
    console.error(`Usage: npm run balance -- --games <${CHUNKS} or more, per seat count> --seed <integer> [--suffix=-v2] [--from .scratch/balance-data.json]`);
    process.exit(1);
  }

  let raw: Telemetry[];
  let meta: { seed: number; gamesPerSeatCount: number; version: string };
  if (values.from) ({ raw, meta } = JSON.parse(readFileSync(values.from, 'utf8')));
  else {
    const started = performance.now();
    const perChunk = Math.ceil(games / CHUNKS);
    const chunk = (seatCount: number, k: number) =>
      new Promise<Telemetry>((resolve, reject) => {
        const worker = new Worker(new URL(import.meta.url), { workerData: { seatCount, games: perChunk, seed: seed * 1000 + seatCount * 100 + k } });
        worker.once('message', resolve).once('error', reject);
      });
    raw = await Promise.all(
      SEAT_COUNTS.map(async (seatCount) => (await Promise.all(Array.from({ length: CHUNKS }, (_, k) => chunk(seatCount, k)))).reduce(mergeTelemetry)),
    );
    meta = { seed, gamesPerSeatCount: perChunk * CHUNKS, version: JSON.parse(readFileSync('package.json', 'utf8')).version };
    console.log(`Simulated ${perChunk * CHUNKS * SEAT_COUNTS.length} games in ${((performance.now() - started) / 1000).toFixed(0)}s`);
  }

  const views = { all: derive(raw), ...Object.fromEntries(raw.map((t) => [t.seatCount, derive([t])])) };
  const data = { meta, adventurers: ADVENTURERS, views, raw };
  const out = (name: string, ext: string) => `.scratch/balance-${name}${values.suffix}.${ext}`;
  writeFileSync(out('data', 'json'), JSON.stringify(data));
  const columns = Object.keys(views.all.cards[0]) as (keyof CardRow)[];
  writeFileSync(
    out('metrics', 'csv'),
    [['seats', ...columns].join(','), ...Object.entries(views).flatMap(([view, v]) => v.cards.map((c) => [view, ...columns.map((k) => (typeof c[k] === 'number' ? +(c[k] as number).toFixed(4) : (c[k] ?? '')))].join(',')))].join('\n') + '\n',
  );
  const template = readFileSync(new URL('./balance-dashboard.template.html', import.meta.url), 'utf8');
  // "<" is escaped so no card text can close the script element.
  writeFileSync(out('dashboard', 'html'), template.replace('/*DATA*/null', () => JSON.stringify({ meta: { ...meta, run: values.suffix }, adventurers: ADVENTURERS, views }).replaceAll('<', '\\u003c')));
  console.log(`Wrote ${out('dashboard', 'html')}, ${out('metrics', 'csv')} and ${out('data', 'json')}`);
}

type CardRow = ReturnType<typeof derive>['cards'][number];

// Turns tallies (one per seat count) into the rates the dashboard shows.
// A win index is wins / expected wins × 100, where a hire or a Seat expects 1 / seatCount wins: 100 is neutral
// at every seat count, so games of 2, 3 and 4 Seats can be read together.
function derive(ts: Telemetry[]) {
  const sum = (f: (t: Telemetry) => number) => ts.reduce((n, t) => n + f(t), 0);
  const ratio = (a: number, b: number) => (b ? a / b : null);
  const seats = sum((t) => t.games * t.seatCount);
  const games = sum((t) => t.games);
  const cardSum = (key: 'paid' | 'points') => sum((t) => Object.values(t.cards).reduce((n, c) => n + c[key], 0));
  // What one Silver buys: all points adventurers scored over all Silver paid to hire them. It turns Silver into points below.
  const silverVp = cardSum('points') / cardSum('paid');

  const rows = ADVENTURERS.map((a) => {
    const of = (t: Telemetry) => t.cards[a.id];
    const phases = [0, 1, 2].map((k) => {
      const hired = sum((t) => of(t).phases[k].hired);
      const wins = sum((t) => of(t).phases[k].wins);
      const expected = sum((t) => of(t).phases[k].hired / t.seatCount);
      return { hired, wins, expected, ownerScore: sum((t) => of(t).phases[k].ownerScore), meanScore: sum((t) => (of(t).phases[k].hired * t.score.sum) / (t.games * t.seatCount)) };
    });
    const total = (key: keyof (typeof phases)[number]) => phases.reduce((n, p) => n + p[key], 0);
    const [hired, wins, expected] = [total('hired'), total('wins'), total('expected')];
    const per = (key: 'paid' | 'silverGained' | 'charmsGained' | 'points') => (hired ? sum((t) => of(t)[key]) / hired : 0);
    const [seen, affordable, bottled] = (['seen', 'affordable', 'bottled'] as const).map((key) => sum((t) => of(t)[key]));
    const immediateVp = per('charmsGained') + per('silverGained') * silverVp;
    const index = (p: { wins: number; expected: number }) => (p.expected ? (100 * p.wins) / p.expected : null);
    return {
      id: a.id,
      market: a.market,
      cost: a.cost,
      suits: (a.suits ?? []).join('+'),
      seen,
      affordable,
      hired,
      wins,
      expectedWins: expected,
      bottled,
      // Hire rate when offered: hires / turns it was in the Open market and affordable.
      prwo: ratio(hired, affordable),
      // Bottled curses / turns it was in the Open market; the share of them taken although it was affordable.
      bottleRate: ratio(bottled, seen),
      bottledByChoice: ratio(sum((t) => of(t).bottledAffordable), bottled),
      winRate: ratio(wins, hired),
      winIndex: index({ wins, expected }),
      // One standard error of the win index.
      winIndexSe: hired && expected ? (100 * Math.sqrt(wins * (1 - wins / hired))) / expected : null,
      winIndexEarly: index(phases[0]),
      winIndexMid: index(phases[1]),
      winIndexLate: index(phases[2]),
      hiredEarly: phases[0].hired,
      hiredMid: phases[1].hired,
      hiredLate: phases[2].hired,
      ownerScore: ratio(total('ownerScore'), hired),
      // Its owners' average final score minus the average Seat's (at the same seat counts).
      ownerScoreDelta: hired ? (total('ownerScore') - total('meanScore')) / hired : null,
      ownerScoreEarly: ratio(phases[0].ownerScore, phases[0].hired),
      ownerScoreMid: ratio(phases[1].ownerScore, phases[1].hired),
      ownerScoreLate: ratio(phases[2].ownerScore, phases[2].hired),
      paid: per('paid'),
      silverGained: per('silverGained'),
      charmsGained: per('charmsGained'),
      immediateVp,
      points: per('points'),
      // Net point-budget efficiency, in points: what it gives now and at game end, minus what its cost would have bought.
      netEfficiency: hired ? immediateVp + per('points') - per('paid') * silverVp : null,
    };
  });
  const prwos = rows.flatMap((r) => r.prwo ?? []).sort((x, y) => x - y);
  const medianPrwo = prwos[Math.floor(prwos.length / 2)];
  const cards = rows.map((r) => ({
    ...r,
    quadrant:
      r.prwo === null || r.winIndex === null ? 'Dead Card'
      : r.winIndex >= 100 ? (r.prwo >= medianPrwo ? 'Meta Dominant' : 'Sleeper OP')
      : r.prwo >= medianPrwo ? 'Face-Down Fodder / Fun Trap'
      : 'Dead Card',
  }));

  const group = (key: string) => {
    const g = (t: Telemetry): GroupTally => t.groups[key] ?? { seats: 0, wins: 0, score: 0 };
    const n = sum((t) => g(t).seats);
    return { key, seats: n, share: n / seats, winIndex: ratio(100 * sum((t) => g(t).wins), sum((t) => g(t).seats / t.seatCount)), score: ratio(sum((t) => g(t).score), n) };
  };
  const groups = [...new Set(ts.flatMap((t) => Object.keys(t.groups)))].sort().map(group);

  // Every hire of an adventurer showing the Suit (or from the market), taken together.
  const tag = (key: string, has: (r: (typeof cards)[number]) => boolean) => {
    const among = cards.filter(has);
    const add = (f: (r: (typeof cards)[number]) => number) => among.reduce((n, r) => n + f(r), 0);
    return {
      key,
      prwo: ratio(add((r) => r.hired), add((r) => r.affordable)),
      bottleRate: ratio(add((r) => r.bottled), add((r) => r.seen)),
      winIndex: ratio(100 * add((r) => r.wins), add((r) => r.expectedWins)),
      hireShare: add((r) => r.hired) / cards.reduce((n, r) => n + r.hired, 0),
    };
  };
  const tags = [
    ...SUITS.map((suit) => tag(`suit:${suit}`, (r) => r.suits.split('+').includes(suit))),
    ...(['moonlit', 'daylight'] as Market[]).map((market) => tag(`market:${market}`, (r) => r.market === market)),
  ];

  const summary = {
    games,
    seats,
    scoreMin: Math.min(...ts.map((t) => t.score.min)),
    scoreAvg: sum((t) => t.score.sum) / seats,
    scoreMax: Math.max(...ts.map((t) => t.score.max)),
    winnerScoreAvg: sum((t) => t.winnerScore) / sum((t) => t.winners),
    leftoverSilver: sum((t) => t.leftoverSilver) / seats,
    leftoverCharms: sum((t) => t.leftoverCharms) / seats,
    bottlesPerGame: sum((t) => t.bottles) / games,
    bottlesPerSeat: sum((t) => t.bottles) / seats,
    moonMovesPerGame: sum((t) => t.moonMoves) / games,
    moonIconMovesPerGame: sum((t) => t.moonIconMoves) / games,
    refreshesPerGame: sum((t) => t.refreshes) / games,
    silverVp,
    medianPrwo,
  };
  return { summary, cards, groups, tags };
}
