// node report.ts <label> <file.jsonl>...   Means by place in turn order (place 1 opens the Round), with the standard error.
import { readFileSync } from 'node:fs';

const [label, ...files] = process.argv.slice(2);
const games = files.flatMap((f) => readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)));
const n = games[0].P.length;
const sum = (v: number | number[]) => (Array.isArray(v) ? v.reduce((a, b) => a + b, 0) : v);
const stat = (xs: number[]) => {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
  return [m, sd / Math.sqrt(xs.length)];
};
const row = (name: string, f: (p: any, g: any) => number, digits = 2, scale = 1) =>
  console.log(
    name.padEnd(26) +
      Array.from({ length: n }, (_, i) => {
        const [m, se] = stat(games.map((g) => f(g.P[i], g)));
        return `${(m * scale).toFixed(digits)}±${(se * scale).toFixed(digits)}`.padStart(14);
      }).join(''),
  );
console.log(`\n== ${label}: ${games.length} games, ${n} Seats (± is 1 standard error; fair win share ${(100 / n).toFixed(1)}%)`);
console.log('place in turn order'.padEnd(26) + Array.from({ length: n }, (_, i) => String(i + 1).padStart(14)).join(''));
row('win share %', (p) => p.win, 1, 100);
row('score', (p) => p.score);
row('score - table mean', (p, g) => p.score - g.P.reduce((a: number, q: any) => a + q.score, 0) / n);
row('charms left', (p) => p.charms);
row('silver left', (p) => p.silver);
row('bottled curses', (p) => p.bottles);
row('charms spent', (p) => p.moonMoves);
row('silver paid', (p) => p.paid);
row('moonlit hires', (p) => p.moonlit);
row('gift silver', (p) => p.giftSilver);
row('gift charms', (p) => p.giftCharms);
row('turns trailing', (p) => sum(p.trailing));
row('turns block changed move', (p) => sum(p.changed));
row('times named leader', (p) => sum(p.targeted));
row('times hit by a block', (p) => sum(p.hit));
row('turns opened at moonlit', (p) => sum(p.openMoonlit));
row('affordable of 3, mean', (p) => sum(p.afford) / 9);
row('best gain open mkt, mean', (p) => sum(p.bestStay) / 9);
row('gain of placement, mean', (p) => sum(p.gain) / 9);
if (process.env.ROUNDS) {
  for (const key of process.env.ROUNDS.split(','))
    for (let r = 0; r < 9; r++) row(`${key} round ${r + 1}`, (p) => p[key][r]);
}
if (process.env.HITBY) for (let b = 0; b < n; b++) row(`hit by place ${b + 1}`, (p) => p.hitBy[b]);
