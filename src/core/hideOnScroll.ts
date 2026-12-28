// The top of a list (title, search, filters) moves away with the finger on the way down
// and comes back with it on the way up, so more of the list shows (owner, 2026-12-09;
// 2026-12-10: it must start to go at once, not after a long scroll). Pure rule: `off` is
// how many points of the top are pushed off the screen, from 0 to `max`.

export type ScrollTrack = { readonly y: number; readonly off: number };

export const SCROLL_START: ScrollTrack = { y: 0, off: 0 };

/** Follow one scroll position. `pinned` (the search box has the keyboard) keeps the top in view. */
export function trackScroll(prev: ScrollTrack, y: number, max: number, pinned = false): ScrollTrack {
  if (pinned || y <= 0 || max <= 0) return { y, off: 0 };
  const off = Math.min(max, Math.max(0, prev.off + (y - prev.y)));
  return { y, off };
}

/** Where the top should rest once the finger and the glide have stopped: all the way in or out. */
export function settle(t: ScrollTrack, max: number): number {
  if (max <= 0 || t.off <= 0) return 0;
  if (t.off >= max) return max;
  // Fully out only when the list has moved far enough that no gap would show above it.
  return t.off >= max / 2 && t.y >= max ? max : 0;
}

/**
 * With a screen reader on, the top stays in view: a control that slid off the screen cannot
 * be found by touch. It may stay only while it leaves the list at least two fifths of the
 * window (very large text can make it taller than that); otherwise it moves away as usual
 * and any scroll up brings it back.
 */
/** The most of the window the top may cover while it is kept in view. */
export const KEEP_TOP_SHARE = 0.6;

export function keepTop(screenReader: boolean, topHeight: number, windowHeight: number): boolean {
  return screenReader && topHeight > 0 && topHeight <= windowHeight * KEEP_TOP_SHARE;
}
