import { createContext, useContext, useEffect, useId, useRef, type FocusEvent, type PointerEvent } from 'react';
import type { AdventurerDef } from '@night-bazaar/engine';

/** what the enlarged card needs to draw the same card again */
export interface ZoomCard {
  def: AdventurerDef;
  /** the price shown on the coin */
  cost: number;
  /** a Bottled curse: the enlarged view shows the face-down back */
  bottled?: boolean;
  stored?: number;
}

/** one small card (or a control that stands for it) asking to be shown enlarged; `key` is unique per instance */
export interface ZoomSource {
  key: string;
  element: HTMLElement;
  card: ZoomCard;
}

export interface ZoomApi {
  /** pointer hover: shown after a short delay (none if the player prefers reduced motion) */
  hover(source: ZoomSource): void;
  unhover(key: string): void;
  /** keyboard focus: shown at once */
  focus(source: ZoomSource): void;
  unfocus(key: string): void;
  /** click or tap on a card that is not picked: pin it, or unpin it if it is the pinned one */
  togglePin(source: ZoomSource): void;
  /** the picked market card: stays shown (below hover, focus and pin) until cleared */
  setPicked(source: ZoomSource | null): void;
  /** a card is going away: drop every slot that holds it */
  release(key: string): void;
}

const noop = () => {};
const inertApi: ZoomApi = { hover: noop, unhover: noop, focus: noop, unfocus: noop, togglePin: noop, setPicked: noop, release: noop };

export interface ZoomContextValue {
  api: ZoomApi;
  pinnedKey: string | null;
}

/** no enlarged view: the default outside a provider (the gallery, the final scores), and inside the enlarged card itself */
export const inertZoom: ZoomContextValue = { api: inertApi, pinnedKey: null };

export const CardZoomContext = createContext<ZoomContextValue>(inertZoom);

export function useCardZoom() {
  return useContext(CardZoomContext);
}

/**
 * Wires one element to the enlarged view of `card`: hover, keyboard focus, pin on demand, and `held` (a picked
 * card stays enlarged until placed). Used by the card itself and by the market's Bottled-curse button beside it.
 */
export function useZoomTrigger<T extends HTMLElement>(card: ZoomCard, held: boolean) {
  const zoom = useCardZoom();
  const { api } = zoom;
  const key = useId();
  const ref = useRef<T>(null);
  const source = (): ZoomSource | null => (ref.current ? { key, element: ref.current, card } : null);
  // the element is going away (picked card placed, Guild re-rendered, dialog closed): drop it from the enlarged view
  useEffect(() => () => api.release(key), [api, key]);
  useEffect(() => {
    if (!held || !ref.current) return;
    api.setPicked({ key, element: ref.current, card });
    return () => api.setPicked(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the card data is fixed for the life of a card; only held and identity matter
  }, [held, api, key]);
  return {
    ref,
    key,
    pinned: zoom.pinnedKey === key,
    togglePin: () => {
      const s = source();
      if (s) api.togglePin(s);
    },
    handlers: {
      onPointerEnter: (e: PointerEvent) => {
        const s = source();
        if (s && e.pointerType !== 'touch') api.hover(s);
      },
      onPointerLeave: () => api.unhover(key),
      onFocus: (e: FocusEvent<HTMLElement>) => {
        const s = source();
        if (s && e.currentTarget.matches(':focus-visible')) api.focus(s);
      },
      onBlur: () => api.unfocus(key),
    },
  };
}
