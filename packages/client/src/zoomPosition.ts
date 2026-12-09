export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}
export interface Size {
  width: number;
  height: number;
}
export type Side = 'right' | 'left';
export interface ZoomOptions {
  /** the side to try first (default right) */
  prefer?: Side;
  /** a box the enlarged card should not cover if some placement avoids it */
  avoid?: Box | null;
}

function clamp(value: number, min: number, max: number) {
  return max < min ? min : Math.min(Math.max(value, min), max);
}

function overlaps(a: Box, b: Box) {
  return a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height;
}

// Where to put the enlarged card (fixed position) so it sits beside the hovered card and stays inside the viewport.
// `margin` is both the gap to the card and the margin kept to the viewport edges.
// Order: preferred side, other side (each only if it fits and clears `avoid`); then, only with `avoid`, the same sides slid back inside the viewport;
// then any side that fits; then clamped on the side with more room.
export function zoomPosition(card: Box, zoom: Size, viewport: Size, margin: number, options: ZoomOptions = {}): { left: number; top: number; side: Side } {
  const top = clamp(card.top + card.height / 2 - zoom.height / 2, margin, viewport.height - margin - zoom.height);
  const minLeft = margin;
  const maxLeft = viewport.width - margin - zoom.width;
  const desired = (side: Side) => (side === 'right' ? card.left + card.width + margin : card.left - margin - zoom.width);
  const fits = (left: number) => left >= minLeft && left <= maxLeft;
  const clears = (left: number) => !options.avoid || !overlaps({ left, top, width: zoom.width, height: zoom.height }, options.avoid);
  const sides: Side[] = options.prefer === 'left' ? ['left', 'right'] : ['right', 'left'];

  for (const side of sides) if (fits(desired(side)) && clears(desired(side))) return { left: desired(side), top, side };
  if (options.avoid)
    for (const side of sides) {
      const left = clamp(desired(side), minLeft, maxLeft);
      if (clears(left)) return { left, top, side };
    }
  for (const side of sides) if (fits(desired(side))) return { left: desired(side), top, side };
  const side: Side = viewport.width - (card.left + card.width) >= card.left ? 'right' : 'left';
  return { left: clamp(desired(side), minLeft, maxLeft), top, side };
}
