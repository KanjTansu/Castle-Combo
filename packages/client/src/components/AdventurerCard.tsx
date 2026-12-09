import { useEffect, useId, useRef, type PointerEvent, type RefObject } from 'react';
import type { Market } from '@night-bazaar/engine';
import type { Suit } from '../suits.ts';
import type { CardInfo, ScoringInfo } from '../cardInfo.ts';
import { abilityTokens, discountTokens, scoringTokens } from '../cardText.ts';
import { th } from '../th.ts';
import { useCardZoom, type ZoomSource } from './cardZoomContext.ts';
import { CardText, MoonGlyph } from './CardText.tsx';
import { SuitIcon } from './SuitIcon.tsx';
import { SuitPortrait } from './SuitPortrait.tsx';

interface Props {
  name: string;
  market: Market;
  cost: number;
  /** shortcut: the engine has no Suits on adventurers yet (tickets 06 and 13), so the live game passes none */
  suits?: Suit[];
  /** shortcut: ability, scoring, discount and Moon icon are not in the engine yet (tickets 06, 07 and 13); only the dev preview passes this */
  info?: CardInfo;
  size: 'normal' | 'mini';
  picked?: boolean;
  /** with onClick: not pickable right now. The button stays focusable and hoverable (aria-disabled), and a click pins the enlarged view instead of picking */
  disabled?: boolean;
  onClick?: () => void;
  /** a placed card: a button whose click pins the enlarged view */
  pinnable?: boolean;
}

// One adventurer, drawn to the card anatomy in docs/art-direction.md. Spans only, so a card can sit inside a button.
// The outer span is the frame; .adv-body is the light card body inside it.
export function AdventurerCard({ name, market, cost, suits, info, size, picked, disabled, onClick, pinnable }: Props) {
  const zoom = useCardZoom();
  const { api } = zoom;
  const key = useId();
  const root = useRef<HTMLElement>(null);
  const pickable = !!onClick && !disabled;
  const asButton = !!onClick || (size === 'normal' && !!pinnable);
  const pinOnly = asButton && !onClick;
  const sourceNow = (): ZoomSource | null => (root.current ? { key, element: root.current, card: { name, market, cost, suits, info } } : null);
  // the card is going away (picked card placed, Guild re-rendered, dialog closed): drop it from the enlarged view
  useEffect(() => () => api.release(key), [api, key]);
  // while picked, the enlarged view stays up until the card is placed or another is picked
  const pickedNow = !!picked && size === 'normal';
  useEffect(() => {
    if (!pickedNow) return;
    const source = root.current && { key, element: root.current, card: { name, market, cost, suits, info } };
    api.setPicked(source);
    return () => api.setPicked(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the card data is fixed for the life of a card; only picked and identity matter
  }, [pickedNow, api, key]);
  const hoverProps = {
    onPointerEnter: (e: PointerEvent) => {
      const source = sourceNow();
      if (source && e.pointerType !== 'touch') api.hover(source);
    },
    onPointerLeave: () => api.unhover(key),
  };
  const className = `adv adv-${size} ${market}${picked ? ' picked' : ''}`;
  const badges = (size === 'mini' ? suits?.slice(0, 1) : suits) ?? [];
  const art = (
    <span className="adv-art" aria-hidden="true">
      <SuitPortrait suit={suits?.[0]} market={market} />
    </span>
  );
  const chips = (
    <span className="adv-suits">
      {badges.map((suit) => (
        <span key={suit} className="suit-chip">
          <SuitIcon suit={suit} title={th.suits[suit]} />
        </span>
      ))}
    </span>
  );
  const body = (
    <span className="adv-body">
      {art}
      {size === 'normal' && (
        <span className="adv-cost" role="img" aria-label={th.table.cost(cost)}>
          {cost}
        </span>
      )}
      {chips}
      {size === 'normal' && (
        <>
          <span className="adv-name" id={pinOnly ? `${key}-name` : undefined}>{name}</span>
          {info?.discount && (
            <span className="adv-discount">
              <CardText tokens={discountTokens(info.discount)} />
            </span>
          )}
          {info?.moonIcon && (
            <span className="adv-moon" role="img" aria-label={th.card.moonIcon}>
              <MoonGlyph />
            </span>
          )}
          <span className="adv-ability" id={pinOnly ? `${key}-ability` : undefined}>{info?.ability && <CardText tokens={abilityTokens(info.ability)} />}</span>
          <span className="adv-box" id={pinOnly ? `${key}-box` : undefined}>{info?.scoring && <ScoringContent scoring={info.scoring} />}</span>
        </>
      )}
    </span>
  );
  if (asButton)
    return (
      <button
        ref={root as RefObject<HTMLButtonElement>}
        type="button"
        className={className}
        aria-disabled={onClick && disabled ? true : undefined}
        aria-pressed={onClick ? picked : undefined}
        aria-expanded={!pickable ? zoom.pinnedKey === key : undefined}
        aria-labelledby={pinOnly ? `${key}-name` : undefined}
        aria-describedby={pinOnly ? `${key}-ability ${key}-box` : undefined}
        aria-label={size === 'mini' ? name : undefined}
        title={size === 'mini' ? name : undefined}
        onClick={() => {
          if (pickable) return onClick();
          const source = sourceNow();
          if (source) api.togglePin(source);
        }}
        onFocus={(e) => {
          const source = sourceNow();
          if (source && e.currentTarget.matches(':focus-visible')) api.focus(source);
        }}
        onBlur={() => api.unfocus(key)}
        {...hoverProps}
      >
        {body}
      </button>
    );
  return size === 'mini' ? (
    <span ref={root} className={className} role="img" aria-label={name} title={name} {...hoverProps}>
      {body}
    </span>
  ) : (
    <span ref={root} className={className} {...hoverProps}>
      {body}
    </span>
  );
}

function ScoringContent({ scoring }: { scoring: ScoringInfo }) {
  return (
    <>
      {scoring.kind === 'vial' ? (
        <span className="adv-points adv-vial" aria-hidden="true">
          <svg viewBox="0 0 20 24" focusable="false">
            <path d="M7.5 1.5H12.5V4.5H7.5Z" style={{ fill: 'var(--gold)', stroke: 'var(--ink)', strokeWidth: 1 }} />
            <path d="M8 4.5H12V8.5Q18.5 11 18.5 16.5Q18.5 22.5 10 22.5Q1.5 22.5 1.5 16.5Q1.5 11 8 8.5Z" style={{ fill: 'var(--frame)', stroke: 'var(--ink)', strokeWidth: 1.2, strokeLinejoin: 'round' }} />
          </svg>
          <span>{scoring.capacity}</span>
        </span>
      ) : (
        <span className="adv-points" aria-hidden="true">
          {scoring.points}
        </span>
      )}
      <span className="adv-condition">
        {scoring.kind !== 'vial' && <span className="sr-only">{th.card.points(scoring.points)} </span>}
        <CardText tokens={scoringTokens(scoring)} />
      </span>
    </>
  );
}
