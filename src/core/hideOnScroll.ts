// When the top of a long list should slide away to leave more room, and when it returns.
// Pure rule: the screen feeds it scroll positions and animates on the answer.

export type ScrollTrack = {
  /** Last scroll position seen, in points from the top. */
  readonly y: number;
  /** Where the finger last changed direction. */
  readonly turn: number;
  readonly dir: -1 | 0 | 1;
  readonly shown: boolean;
};

export const SCROLL_START: ScrollTrack = { y: 0, turn: 0, dir: 0, shown: true };

/** How far a finger must travel one way before the top moves. Stops flicker on tiny moves. */
export const SLOP = 24;

/**
 * Next state for a new scroll position.
 * - Near the very top the header always shows (also covers the iOS bounce, where y < 0).
 * - Scrolling down by more than SLOP, once past the header's own height, hides it.
 * - Scrolling up by more than SLOP shows it again.
 * - `pinned` (the search box has the keyboard) keeps it shown.
 */
export function trackScroll(prev: ScrollTrack, y: number, headerHeight: number, pinned = false): ScrollTrack {
  const dy = y - prev.y;
  const dir: -1 | 0 | 1 = dy > 0 ? 1 : dy < 0 ? -1 : prev.dir;
  const turn = dir !== prev.dir ? prev.y : prev.turn;
  let shown = prev.shown;
  if (pinned || y <= 8) shown = true;
  else if (dir === 1 && y - turn > SLOP && y > headerHeight) shown = false;
  else if (dir === -1 && turn - y > SLOP) shown = true;
  return { y, turn, dir, shown };
}
