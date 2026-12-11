// Prints the block-0 balance picture as markdown: node .scratch/balance-v6/compare.mjs > .scratch/balance-v6/tables.md
// A = block 0 seed 1, B = block 0 seed 2, K = blocking Veteran (0.25) seed 1, all on the same card data; V5 = the old run.
import { readFileSync } from 'node:fs';
const load = (suffix) => JSON.parse(readFileSync(`.scratch/balance-data${suffix}.json`, 'utf8'));
const [A, B, K, V5] = ['-v6', '-v6-seed2', '-v6-blocking', '-v5'].map(load);
const VIEWS = ['2', '3', '4', '5', 'all'];
const [LOW, HIGH] = [76, 132];
const f = (x, d = 1) => (x == null ? '–' : x.toFixed(d));
const table = (head, rows) => console.log([`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n') + '\n');
const card = (D, view, id) => D.views[view]?.cards.find((c) => c.id === id);
const group = (D, view, key) => D.views[view]?.groups.find((g) => g.key === key);
// Seeds 1 and 2 of block 0 pooled: win index and its standard error from summed wins and hires.
const pooled = (view, id) => {
  const [a, b] = [card(A, view, id), card(B, view, id)];
  const [hired, wins, expected, affordable] = ['hired', 'wins', 'expectedWins', 'affordable'].map((k) => a[k] + b[k]);
  return { hired, prwo: hired / affordable, index: (100 * wins) / expected, se: (100 * Math.sqrt(wins * (1 - wins / hired))) / expected };
};

console.log(`# Block-0 balance tables (card data v${A.meta.version}, ${A.meta.gamesPerSeatCount} games per Table size and seed)\n`);

console.log('## Win share by place in turn order (%, ±1 standard error; a shared win counts for each winner)\n');
for (const [name, runs] of [['block 0, seeds 1+2', [A, B]], ['blocking 0.25, seed 1', [K]]])
  table([name, 'games', 'fair', '1', '2', '3', '4', '5'], ['2', '3', '4', '5'].map((v) => {
    const games = runs.reduce((n, D) => n + D.views[v].summary.games, 0);
    return [`${v} Seats`, games, f(100 / v), ...[1, 2, 3, 4, 5].map((k) => {
      const gs = runs.map((D) => group(D, v, `order:${k}`)).filter(Boolean);
      if (!gs.length) return '';
      const [seats, wins] = [gs.reduce((n, g) => n + g.seats, 0), gs.reduce((n, g) => n + (g.winIndex * g.seats) / v / 100, 0)];
      const p = wins / seats;
      return `${f(100 * p)}±${f(100 * Math.sqrt((p * (1 - p)) / seats))}`;
    })];
  }));

console.log('## Table summary\n');
const S = ['scoreMin', 'scoreAvg', 'scoreMax', 'winnerScoreAvg', 'leftoverSilver', 'leftoverCharms', 'bottlesPerSeat', 'moonMovesPerGame', 'moonIconMovesPerGame', 'refreshesPerGame', 'silverVp', 'medianPrwo'];
for (const v of VIEWS) table([`${v}`, ...S], [['block 0 s1', A], ['block 0 s2', B], ['blocking', K], ['v5 (v0.28.0, blocking)', V5]].filter(([, D]) => D.views[v]).map(([n, D]) => [n, ...S.map((k) => f(D.views[v].summary[k], 2))]));

console.log('## Groups: win index (share of Seats), block 0 seed 1 / seed 2 / blocking / v5\n');
for (const v of ['4', 'all']) {
  const keys = [...new Set([A, B, K].flatMap((D) => D.views[v].groups.map((g) => g.key)))].filter((k) => !k.startsWith('order:')).sort();
  table([`${v}`, 'block 0 s1', 'block 0 s2', 'blocking', 'v5', 'avg score (block 0 s1)'], keys.map((k) => [k, ...[A, B, K, V5].map((D) => { const g = group(D, v, k); return g ? `${f(g.winIndex, 0)} (${f(100 * g.share, 0)}%)` : '–'; }), f(group(A, v, k)?.score)]));
}
console.log('## Tags: every hire showing the Suit or from the market (win index, hire share), block 0 s1 / s2 / blocking\n');
table(['all', 'block 0 s1', 'block 0 s2', 'blocking'], A.views.all.tags.map((t, i) => [t.key, ...[A, B, K].map((D) => `${f(D.views.all.tags[i].winIndex, 0)} (${f(100 * D.views.all.tags[i].hireShare, 0)}%)`)]));

const ids = A.adventurers.map((a) => a.id);
const row = (id, v) => {
  const [a, b, k, p, old] = [card(A, v, id), card(B, v, id), card(K, v, id), pooled(v, id), card(V5, v, id)];
  return [id, a.cost, a.suits, `${f(p.index, 0)}±${f(p.se, 0)}`, f(a.winIndex, 0), f(b.winIndex, 0), f(k.winIndex, 0), f(old?.winIndex, 0), p.hired, f(100 * p.prwo), f(100 * k.prwo), f(100 * a.winRate), f(a.points), f(a.netEfficiency), f(a.ownerScoreDelta), f(100 * a.bottleRate)];
};
const HEAD = ['id', 'cost', 'suits', 'win index s1+s2 ±SE', 's1', 's2', 'blocking', 'v5', 'hires s1+s2', 'hired when affordable %', 'same, blocking', 'win rate % s1', 'points', 'net efficiency', 'owner score Δ', 'bottled when seen %'];
for (const v of ['4', 'all']) {
  console.log(`## Outside ${LOW}–${HIGH} on both block-0 seeds, ${v === 'all' ? 'all Table sizes' : v + ' Seats'}\n`);
  const out = ids.filter((id) => [A, B].every((D) => { const x = card(D, v, id).winIndex; return x < LOW || x > HIGH; }));
  table(HEAD, out.map((id) => row(id, v)));
  console.log(`Outside on one seed only: ${ids.filter((id) => !out.includes(id) && [A, B].some((D) => { const x = card(D, v, id).winIndex; return x < LOW || x > HIGH; })).map((id) => `${id} (${f(card(A, v, id).winIndex, 0)} / ${f(card(B, v, id).winIndex, 0)})`).join(', ') || 'none'}\n`);
}
console.log('## Outside the band under blocking (seed 1) but inside it on both block-0 seeds, 4 Seats: blocking artifacts\n');
table(HEAD, ids.filter((id) => { const k = card(K, '4', id).winIndex; return (k < LOW || k > HIGH) && [A, B].every((D) => { const x = card(D, '4', id).winIndex; return x >= LOW && x <= HIGH; }); }).map((id) => row(id, '4')));

console.log('## Largest moves from blocking to block 0 (all Table sizes, pooled block 0 minus blocking; SE of the difference about 3.5)\n');
const moves = ids.map((id) => ({ id, d: pooled('all', id).index - card(K, 'all', id).winIndex })).sort((x, y) => Math.abs(y.d) - Math.abs(x.d)).slice(0, 12);
table(['id', 'move', ...HEAD.slice(1)], moves.map((m) => [m.id, f(m.d), ...row(m.id, 'all').slice(1)]));

console.log('## Every adventurer, all Table sizes, by pooled block-0 win index\n');
table(HEAD, ids.map((id) => ({ id, x: pooled('all', id).index })).sort((x, y) => y.x - x.x).map(({ id }) => row(id, 'all')));
console.log('## Least hired when affordable (all Table sizes, block 0)\n');
table(HEAD, ids.map((id) => ({ id, x: pooled('all', id).prwo })).sort((x, y) => x.x - y.x).slice(0, 12).map(({ id }) => row(id, 'all')));
console.log('## Most hired when affordable (all Table sizes, block 0)\n');
table(HEAD, ids.map((id) => ({ id, x: pooled('all', id).prwo })).sort((x, y) => y.x - x.x).slice(0, 12).map(({ id }) => row(id, 'all')));
console.log(`Never hired in block 0 (either seed, any Table size): ${ids.filter((id) => ['2', '3', '4', '5'].some((v) => [A, B].some((D) => card(D, v, id).hired === 0))).join(', ') || 'none'}\n`);
