import type { RefObject } from 'react';
import type { AdventurerDef, Scoring } from '@night-bazaar/engine';
import { abilityTokens, scoringTokens } from '../cardText.ts';
import { th } from '../th.ts';
import { useZoomTrigger } from './cardZoomContext.ts';
import { CardText, MarketGlyph, MoonGlyph } from './CardText.tsx';
import { SuitIcon } from './SuitIcon.tsx';
import { AdventurerPortrait } from './AdventurerPortrait.tsx';

interface Props {
  def: AdventurerDef;
  /** the price on the coin: hireCost for a market card; defaults to the printed cost */
  cost?: number;
  /** a Bottled curse: drawn face down, with no cost, Suits or text */
  bottled?: boolean;
  /** a Treasury in a Guild: the Silver stored on it so far, shown as stored/capacity */
  stored?: number;
  size: 'normal' | 'mini';
  picked?: boolean;
  /** keeps the enlarged view up (the card is picked, as a hire or as a Bottled curse) */
  held?: boolean;
  /** with onClick: not pickable right now. The button stays focusable and hoverable (aria-disabled), and a click pins the enlarged view instead of picking */
  disabled?: boolean;
  onClick?: () => void;
  /** a placed card: a button whose click pins the enlarged view */
  pinnable?: boolean;
}

export const nameOf = (def: AdventurerDef) => th.adventurers[def.id] ?? def.id;

// One adventurer, drawn to the card anatomy in docs/art-direction.md, from the engine's card data. Spans only, so a card can sit inside a button.
// The outer span is the frame; .adv-body is the light card body inside it (or the dark back of a Bottled curse).
export function AdventurerCard({ def, cost = def.cost, bottled, stored, size, picked, held, disabled, onClick, pinnable }: Props) {
  const trigger = useZoomTrigger<HTMLElement>({ def, cost, bottled, stored }, !!held || (!!picked && size === 'normal'));
  const { key } = trigger;
  const pickable = !!onClick && !disabled;
  const asButton = !!onClick || (size === 'normal' && !!pinnable);
  const pinOnly = asButton && !onClick;
  const name = bottled ? th.table.bottledCurse : nameOf(def);
  const lines = bottled ? [] : th.cardLines(def);
  if (!bottled && stored !== undefined && def.scoring?.type === 'treasury') lines.push(th.table.treasuryStored(stored, def.scoring.capacity));
  const className = `adv adv-${size} ${def.market}${bottled ? ' adv-bottled' : ''}${picked ? ' picked' : ''}`;
  const body = bottled ? <BottleBack /> : <CardFace def={def} cost={cost} stored={stored} size={size} nameId={pinOnly ? `${key}-name` : undefined} />;
  // normal size: the screen-reader wording of the whole card, one sentence per line of th.cardLines
  const sr =
    size === 'normal' && lines.length > 0 ? (
      <span className="sr-only" id={`${key}-text`}>
        {lines.join(' / ')}
      </span>
    ) : null;
  const labelled = size === 'mini' || bottled;

  if (asButton)
    return (
      <button
        ref={trigger.ref as RefObject<HTMLButtonElement>}
        type="button"
        className={className}
        aria-disabled={onClick && disabled ? true : undefined}
        aria-pressed={onClick ? picked : undefined}
        aria-expanded={!pickable ? trigger.pinned : undefined}
        aria-labelledby={pinOnly && !labelled ? `${key}-name` : undefined}
        aria-describedby={pinOnly && sr ? `${key}-text` : undefined}
        aria-label={labelled ? name : undefined}
        title={labelled ? name : undefined}
        onClick={() => (pickable ? onClick() : trigger.togglePin())}
        {...trigger.handlers}
      >
        {body}
        {sr}
      </button>
    );
  return labelled ? (
    <span ref={trigger.ref as RefObject<HTMLSpanElement>} className={className} role="img" aria-label={name} title={name} onPointerEnter={trigger.handlers.onPointerEnter} onPointerLeave={trigger.handlers.onPointerLeave}>
      {body}
    </span>
  ) : (
    <span ref={trigger.ref as RefObject<HTMLSpanElement>} className={className} onPointerEnter={trigger.handlers.onPointerEnter} onPointerLeave={trigger.handlers.onPointerLeave}>
      {body}
      {sr}
    </span>
  );
}

function CardFace({ def, cost, stored, size, nameId }: { def: AdventurerDef; cost: number; stored?: number; size: 'normal' | 'mini'; nameId?: string }) {
  const suits = def.suits ?? [];
  const badges = size === 'mini' ? suits.slice(0, 1) : suits;
  return (
    <span className="adv-body">
      <span className="adv-art" aria-hidden="true">
        <AdventurerPortrait def={def} />
      </span>
      {size === 'normal' && (
        <span className="adv-cost" role="img" aria-label={th.table.cost(cost)}>
          {cost}
        </span>
      )}
      <span className="adv-suits" aria-hidden="true">
        {badges.map((suit, i) => (
          <span key={`${suit}${i}`} className="suit-chip">
            <SuitIcon suit={suit} />
          </span>
        ))}
      </span>
      {size === 'normal' && (
        <>
          <span className="adv-name" id={nameId}>
            {nameOf(def)}
          </span>
          {def.discount && (
            <span className={`adv-discount on-${def.discount.market}`} aria-hidden="true">
              <MarketGlyph market={def.discount.market === 'both' ? 'moonlit' : def.discount.market} />
              <span className="adv-discount-coin">−{def.discount.amount}</span>
              <MarketGlyph market={def.discount.market === 'both' ? 'daylight' : def.discount.market} />
            </span>
          )}
          {def.moon && (
            <span className={`adv-moon to-${def.moon}`} aria-hidden="true">
              <MoonGlyph />
              {/* Moonlit Stalls are drawn above Daylight Stalls: the arrow is the way the Moon goes */}
              <svg viewBox="0 0 10 16" focusable="false">
                <path d={def.moon === 'moonlit' ? 'M5 14V3M1.5 6.5L5 2.5 8.5 6.5' : 'M5 2V13M1.5 9.5L5 13.5 8.5 9.5'} style={{ fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }} />
              </svg>
            </span>
          )}
          <span className="adv-ability" aria-hidden="true">
            {abilityTokens(def.ability).map((line, i) => (
              <span key={i} className={line.joiner ? 'adv-line adv-join' : 'adv-line'}>
                <CardText tokens={line.tokens} />
              </span>
            ))}
          </span>
          <span className="adv-score" aria-hidden="true">
            {def.scoring && <ScoringContent scoring={def.scoring} stored={stored} />}
          </span>
        </>
      )}
    </span>
  );
}

function ScoringContent({ scoring, stored }: { scoring: Scoring; stored?: number }) {
  return (
    <>
      {scoring.type === 'treasury' && (
        <span className="adv-points adv-treasury">
          <svg viewBox="0 0 30 24" focusable="false">
            {/* a chest, 5:4 like its box in table.css, so the box fits stored/capacity: domed gold lid over a wooden box, the same brown on both markets; the box holds stored/capacity */}
            {/* the lid is flat with cut corners, not a dome */}
            <path d="M1.5 9.5V6L5 2.5H25L28.5 6V9.5Z" style={{ fill: 'var(--gold)', stroke: 'var(--ink)', strokeWidth: 1.2, strokeLinejoin: 'round' }} />
            <path d="M1.5 9.5H28.5V22.5H1.5Z" style={{ fill: 'var(--daylight-deep)', stroke: 'var(--ink)', strokeWidth: 1.2, strokeLinejoin: 'round' }} />
          </svg>
          {/* a card not yet in a Guild holds 0 */}
          <span>{`${stored ?? 0}/${scoring.capacity}`}</span>
        </span>
      )}
      {scoring.type !== 'treasury' && <span className="adv-points">{scoring.points}</span>}
      <span className="adv-condition">
        <CardText tokens={scoringTokens(scoring)} />
      </span>
      {/* a Treasury reads chest, "per Silver", then its points per Silver at the right end */}
      {scoring.type === 'treasury' && <span className="adv-points">{scoring.points ?? 1}</span>}
    </>
  );
}

/** The face-down back of a Bottled curse: a stoppered bottle on the dark body, in the market frame. */
function BottleBack() {
  return (
    <span className="adv-body adv-back" aria-hidden="true">
      <svg className="adv-back-art" viewBox="0 0 60 84" focusable="false">
        <circle cx="30" cy="50" r="24" style={{ fill: 'var(--bottle-glow)' }} />
        <path d="M30 6 L33 9 L30 12 L27 9 Z M14 20 L15.5 22 L14 24 L12.5 22 Z M47 16 L48.5 18 L47 20 L45.5 18 Z" style={{ fill: 'var(--gold)' }} />
        {/* cork, lip, neck and round belly */}
        <rect x="24.5" y="15" width="11" height="9" rx="2" style={{ fill: 'var(--bottle-cork)', stroke: 'var(--ink)', strokeWidth: 1.6 }} />
        <rect x="22.5" y="23" width="15" height="4" rx="2" style={{ fill: 'var(--bottle-glass)', stroke: 'var(--ink)', strokeWidth: 1.6 }} />
        <path d="M25 27 H35 V35 Q48 40 48 54 Q48 72 30 72 Q12 72 12 54 Q12 40 25 35 Z" style={{ fill: 'var(--bottle-glass)', stroke: 'var(--ink)', strokeWidth: 2, strokeLinejoin: 'round' }} />
        {/* the curse: a dark brew with a swirl, sealed in */}
        <path d="M14.2 52 Q22 48 30 52 Q38 56 45.8 52 Q46 70 30 70 Q14 70 14.2 52 Z" style={{ fill: 'var(--bottle-brew)' }} />
        <path d="M24 60 Q27 55 31 58 Q34 61 31 63 Q28 64.5 27.5 62" style={{ fill: 'none', stroke: 'var(--charm)', strokeWidth: 1.6, strokeLinecap: 'round' }} />
        <path d="M17.5 44 Q19 39 23.5 37.5" style={{ fill: 'none', stroke: 'var(--rim)', strokeWidth: 1.6, strokeLinecap: 'round' }} />
        {/* wax seal string over the cork */}
        <path d="M24 21 Q30 25 36 21" style={{ fill: 'none', stroke: 'var(--danger-on-card)', strokeWidth: 1.4 }} />
      </svg>
    </span>
  );
}
