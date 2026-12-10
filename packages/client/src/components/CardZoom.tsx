import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { zoomPosition, type Box } from '../zoomPosition.ts';
import { AdventurerCard } from './AdventurerCard.tsx';
import { CardZoomContext, inertZoom, type ZoomApi, type ZoomSource } from './cardZoomContext.ts';

// The enlarged card: same 5:7 ratio as the small card, drawn by the same AdventurerCard at twice the 140px token size.
// The size-dependent tokens (frame, coin, chip, text) are scaled in .card-zoom in table.css.
export const ZOOM_WIDTH = 280;
export const ZOOM_HEIGHT = 392;
export const ZOOM_MARGIN = 8;
const HOVER_DELAY_MS = 250;

function prefersReducedMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function boxOf(el: Element): Box {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

interface Props {
  children: ReactNode;
  /** the picked market card's enlarged view keeps off this element (your Guild) when a side allows it */
  avoidRef?: RefObject<HTMLElement | null>;
}

// One provider owns one enlarged card, drawn as a fixed overlay after its children.
// Mount it in Table, and again inside the opponent dialog: a fixed element outside a modal dialog is painted under it.
// Which card is shown, first match wins: hovered, keyboard-focused, pinned (clicked), picked.
export function CardZoomProvider({ children, avoidRef }: Props) {
  const [hovered, setHovered] = useState<ZoomSource | null>(null);
  const [focused, setFocused] = useState<ZoomSource | null>(null);
  const [pinned, setPinned] = useState<ZoomSource | null>(null);
  const [picked, setPickedSource] = useState<ZoomSource | null>(null);
  const hoveredNow = useRef<ZoomSource | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const api = useMemo<ZoomApi>(() => {
    const showHover = (source: ZoomSource | null) => {
      hoveredNow.current = source;
      setHovered(source);
    };
    return {
      hover(source) {
        window.clearTimeout(timer.current);
        // moving from one card to the next switches at once; only the first hover waits
        const delay = hoveredNow.current || prefersReducedMotion() ? 0 : HOVER_DELAY_MS;
        if (delay === 0) showHover(source);
        else timer.current = window.setTimeout(() => showHover(source), delay);
      },
      unhover(key) {
        window.clearTimeout(timer.current);
        if (hoveredNow.current?.key === key) showHover(null);
      },
      focus: (source) => setFocused(source),
      unfocus: (key) => setFocused((s) => (s?.key === key ? null : s)),
      togglePin: (source) => setPinned((s) => (s?.key === source.key ? null : source)),
      setPicked: setPickedSource,
      release(key) {
        window.clearTimeout(timer.current);
        if (hoveredNow.current?.key === key) showHover(null);
        const drop = (s: ZoomSource | null) => (s?.key === key ? null : s);
        setFocused(drop);
        setPinned(drop);
        setPickedSource(drop);
      },
    };
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Esc, or a press anywhere outside the pinned card, unpins it. Esc is swallowed so it does not also close a dialog.
  useEffect(() => {
    if (!pinned) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      setPinned(null);
    };
    const onPress = (e: PointerEvent) => {
      if (!(e.target instanceof Node) || !pinned.element.contains(e.target)) setPinned(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPress, true);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPress, true);
    };
  }, [pinned]);

  const value = useMemo(() => ({ api, pinnedKey: pinned?.key ?? null }), [api, pinned]);
  const shown = hovered ?? focused ?? pinned ?? picked;
  // also while the picked card is hovered: its neighbor and OR choices sit right beside the market
  const onlyPicked = shown !== null && shown.key === picked?.key;

  return (
    <CardZoomContext.Provider value={value}>
      {children}
      {shown && <ZoomOverlay source={shown} keepClearOfGuild={onlyPicked} avoidRef={avoidRef} />}
    </CardZoomContext.Provider>
  );
}

function ZoomOverlay({ source, keepClearOfGuild, avoidRef }: { source: ZoomSource; keepClearOfGuild: boolean; avoidRef?: RefObject<HTMLElement | null> }) {
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const place = () => {
      if (!source.element.isConnected) return;
      const root = document.documentElement;
      const viewport = { width: root.clientWidth, height: root.clientHeight };
      const card = boxOf(source.element);
      const avoid = keepClearOfGuild && avoidRef?.current ? boxOf(avoidRef.current) : null;
      // the picked card sits in a market column beside the Guild: prefer the side away from the Guild's column
      const prefer = card.left + card.width / 2 < viewport.width / 2 ? 'left' : 'right';
      const { left, top } = zoomPosition(card, { width: ZOOM_WIDTH, height: ZOOM_HEIGHT }, viewport, ZOOM_MARGIN, keepClearOfGuild ? { prefer, avoid } : {});
      setPos((p) => (p && p.left === left && p.top === top ? p : { left, top }));
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [source, keepClearOfGuild, avoidRef]);

  const style = { left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? 'visible' : 'hidden', '--card-w': `${ZOOM_WIDTH}px`, '--card-h': `${ZOOM_HEIGHT}px` } as CSSProperties;
  return (
    <div className="card-zoom" aria-hidden="true" style={style}>
      <CardZoomContext.Provider value={inertZoom}>
        <AdventurerCard {...source.card} size="normal" />
      </CardZoomContext.Provider>
    </div>
  );
}
