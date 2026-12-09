import { describe, expect, it } from 'vitest';
import { zoomPosition, type Box } from './zoomPosition.ts';

const zoom = { width: 280, height: 392 };
const viewport = { width: 1280, height: 800 };
const margin = 8;
const card = (left: number, top: number): Box => ({ left, top, width: 140, height: 196 });

function inside(p: { left: number; top: number }, vp = viewport) {
  return p.left >= margin && p.top >= margin && p.left + zoom.width <= vp.width - margin && p.top + zoom.height <= vp.height - margin;
}

describe('zoomPosition', () => {
  it('goes to the right of the card when there is room, one margin away from it', () => {
    const p = zoomPosition(card(100, 300), zoom, viewport, margin);
    expect(p.side).toBe('right');
    expect(p.left).toBe(100 + 140 + margin);
  });

  it('centres vertically on the card when that fits', () => {
    const p = zoomPosition(card(100, 300), zoom, viewport, margin);
    expect(p.top).toBe(300 + 98 - 196);
  });

  it('goes to the left when the right side has no room', () => {
    const p = zoomPosition(card(1000, 300), zoom, viewport, margin);
    expect(p.side).toBe('left');
    expect(p.left).toBe(1000 - margin - 280);
  });

  it('clamps inside the viewport when neither side has room', () => {
    const narrow = { width: 400, height: 800 };
    const p = zoomPosition(card(130, 300), zoom, narrow, margin);
    expect(inside(p, narrow)).toBe(true);
  });

  it('clamps at the top and at the bottom', () => {
    expect(zoomPosition(card(100, 0), zoom, viewport, margin).top).toBe(margin);
    expect(zoomPosition(card(100, 700), zoom, viewport, margin).top).toBe(viewport.height - margin - zoom.height);
  });

  it('honours a preferred left side and falls back to the right when it does not fit', () => {
    expect(zoomPosition(card(600, 300), zoom, viewport, margin, { prefer: 'left' }).side).toBe('left');
    expect(zoomPosition(card(20, 300), zoom, viewport, margin, { prefer: 'left' }).side).toBe('right');
  });

  it('keeps clear of an avoided box when a side allows it', () => {
    const avoid: Box = { left: 400, top: 0, width: 440, height: 800 };
    const p = zoomPosition(card(20, 300), zoom, viewport, margin, { prefer: 'left', avoid });
    expect(p.left + zoom.width).toBeLessThanOrEqual(avoid.left);
    expect(inside(p)).toBe(true);
  });

  it('ignores the avoided box when no placement can clear it', () => {
    const avoid: Box = { left: 0, top: 0, width: 1280, height: 800 };
    const p = zoomPosition(card(20, 300), zoom, viewport, margin, { avoid });
    expect(inside(p)).toBe(true);
  });

  it('never leaves the viewport, over a grid of card positions and viewport sizes', () => {
    for (const vp of [
      { width: 296, height: 408 },
      { width: 360, height: 700 },
      { width: 1024, height: 768 },
      { width: 1920, height: 1080 },
    ]) {
      for (let x = -100; x <= vp.width; x += 37) {
        for (let y = -100; y <= vp.height; y += 41) {
          for (const prefer of ['left', 'right'] as const) {
            const p = zoomPosition(card(x, y), zoom, vp, margin, { prefer });
            expect(inside(p, vp)).toBe(true);
          }
        }
      }
    }
  });
});
