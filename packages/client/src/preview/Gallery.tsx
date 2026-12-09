import type { Market } from '@night-bazaar/engine';
import { SuitPortrait } from '../components/SuitPortrait.tsx';
import { SUITS, type Suit } from '../suits.ts';

// Development-only art review sheet (open with ?gallery): every portrait on both markets at the
// normal and the mini card width. It has no game text, so it does not use the Thai language file.
const WIDTHS = [140, 48];
const MARKETS: Market[] = ['moonlit', 'daylight'];
const SUBJECTS: (Suit | undefined)[] = [undefined, ...SUITS];

export function Gallery() {
  return (
    <main style={{ display: 'grid', gap: 16, padding: 16 }}>
      {MARKETS.map((market) => (
        <section key={market} style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          {SUBJECTS.map((suit) => (
            <div key={suit ?? 'neutral'} data-suit={suit ?? 'neutral'} style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
              {WIDTHS.map((width) => (
                <div key={width} style={{ width, borderRadius: 6, overflow: 'hidden', lineHeight: 0 }}>
                  <SuitPortrait suit={suit} market={market} />
                </div>
              ))}
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
