import { SUITS, type Market, type Suit } from '@night-bazaar/engine';
import { AdventurerCard } from '../components/AdventurerCard.tsx';
import { SuitIcon } from '../components/SuitIcon.tsx';
import { SuitPortrait } from '../components/SuitPortrait.tsx';
import { sampleCatalog } from './sampleCatalog.ts';

// Development-only art review sheet (open with ?gallery): every adventurer as a normal and a mini card, grouped by first Suit
// (?gallery=seers shows one Suit), the Suit portraits that are the fallback, on both markets at the normal and the mini
// card width, the six Suit badges, and the Bottled curse back on both markets at normal and mini size.
const WIDTHS = [140, 48];
const MARKETS: Market[] = ['moonlit', 'daylight'];
const SUBJECTS: (Suit | undefined)[] = [undefined, ...SUITS];
const sampleOf = (market: Market) => sampleCatalog.find((a) => a.market === market)!;

const only = new URLSearchParams(location.search).get('gallery');

export function Gallery() {
  return (
    <main style={{ display: 'grid', gap: 16, padding: 16, maxWidth: 'none' }}>
      {SUITS.filter((suit) => !only || suit === only).map((suit) => (
        <section key={suit} data-adventurers={suit} style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          {sampleCatalog
            .filter((a) => a.suits?.[0] === suit)
            .map((a) => (
              <div key={a.id} data-adventurer={a.id}>
                <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end' }}>
                  <AdventurerCard def={a} size="normal" />
                  <AdventurerCard def={a} size="mini" />
                </div>
                {/* the card id, so a card can be named when asking for a change */}
                <code style={{ display: 'block', marginTop: 4, fontSize: 12, userSelect: 'all' }}>{a.id}</code>
              </div>
            ))}
        </section>
      ))}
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
      <section style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        {SUITS.map((suit) => (
          <div key={suit} data-suit-icon={suit} style={{ width: 48, height: 48 }}>
            <SuitIcon suit={suit} />
          </div>
        ))}
      </section>
      <section style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        {MARKETS.map((market) => (
          <div key={market} data-bottled={market} style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
            <AdventurerCard def={sampleOf(market)} bottled size="normal" />
            <AdventurerCard def={sampleOf(market)} bottled size="mini" />
          </div>
        ))}
      </section>
    </main>
  );
}
