// Throwaway loader hook for balance runs with another Veteran block weight. Not part of the game.
// It rewrites two constants in memory as the engine's own source files are loaded; nothing on disk changes:
//   - BLOCK_WEIGHT in packages/engine/src/ai.ts → $BLOCK_WEIGHT (when set), or 0 for an import of `ai.ts?block0`
//   - SEAT_COUNTS in packages/engine/src/balance-cli.ts → 2, 3, 4, 5
// Worker threads inherit --import, so the workers of `npm run balance` play with the patched Veteran too.
import { registerHooks } from 'node:module';

const swap = (source, from, to) => {
  const text = String(source);
  if (text.split(from).length !== 2) throw new Error(`block-hook: expected exactly one "${from}"`);
  return text.replace(from, to);
};

registerHooks({
  load(url, context, nextLoad) {
    const result = nextLoad(url, context);
    const weight = url.endsWith('/engine/src/ai.ts?block0') ? '0' : url.endsWith('/engine/src/ai.ts') ? process.env.BLOCK_WEIGHT : undefined;
    if (weight !== undefined) return { ...result, source: swap(result.source, 'BLOCK_WEIGHT = 0.25;', `BLOCK_WEIGHT = ${Number(weight)};`) };
    if (url.endsWith('/engine/src/balance-cli.ts')) return { ...result, source: swap(result.source, 'SEAT_COUNTS = [2, 3, 4];', 'SEAT_COUNTS = [2, 3, 4, 5];') };
    return result;
  },
});
