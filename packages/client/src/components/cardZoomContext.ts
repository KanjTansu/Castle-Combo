import { createContext, useContext } from 'react';
import type { Market } from '@night-bazaar/engine';
import type { CardInfo } from '../cardInfo.ts';
import type { Suit } from '../suits.ts';

/** what the enlarged card needs to draw the same adventurer again */
export interface ZoomCard {
  name: string;
  market: Market;
  cost: number;
  suits?: Suit[];
  info?: CardInfo;
}

/** one small card asking to be shown enlarged; `key` is unique per card instance */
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
