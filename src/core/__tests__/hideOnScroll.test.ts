import { keepTop, SCROLL_START, settle, trackScroll, type ScrollTrack } from '../hideOnScroll';

const MAX = 300;
const run = (ys: number[], pinned = false, from: ScrollTrack = SCROLL_START) => ys.reduce((t, y) => trackScroll(t, y, MAX, pinned), from);

describe('the top of a list moves away while scrolling', () => {
  it('starts in view', () => {
    expect(SCROLL_START.off).toBe(0);
  });

  it('starts to go at once and moves with the finger', () => {
    expect(run([10]).off).toBe(10);
    expect(run([10, 60, 120]).off).toBe(120);
  });

  it('is never pushed further than its own height', () => {
    expect(run([200, 400, 900]).off).toBe(MAX);
  });

  it('comes back with the finger on the way up, from anywhere in the list', () => {
    const down = run([200, 400, 900]);
    expect(run([860], false, down).off).toBe(MAX - 40);
    expect(run([860, 500], false, down).off).toBe(0);
  });

  it('goes again on the next move down', () => {
    const up = run([200, 400, 900, 500]);
    expect(up.off).toBe(0);
    expect(run([550], false, up).off).toBe(50);
  });

  it('is in view at the very top, also during the bounce', () => {
    const down = run([200, 400, 900]);
    expect(run([0], false, down).off).toBe(0);
    expect(run([-30], false, down).off).toBe(0);
  });

  it('stays in view while the search box has the keyboard', () => {
    expect(run([200, 400, 600], true).off).toBe(0);
  });

  it('rests all the way in or all the way out', () => {
    expect(settle({ y: 900, off: 0 }, MAX)).toBe(0);
    expect(settle({ y: 900, off: MAX }, MAX)).toBe(MAX);
    expect(settle({ y: 900, off: 200 }, MAX)).toBe(MAX);
    expect(settle({ y: 900, off: 100 }, MAX)).toBe(0);
  });

  it('never rests out of view where that would leave a gap above the list', () => {
    expect(settle({ y: 200, off: 200 }, MAX)).toBe(0);
  });
});

describe('the top stays in view for a screen reader', () => {
  it('moves away as usual when no screen reader is on', () => {
    expect(keepTop(false, 330, 932)).toBe(false);
  });

  it('stays when a screen reader is on and the list keeps two fifths of the window', () => {
    expect(keepTop(true, 330, 932)).toBe(true);
    expect(keepTop(true, 358, 667)).toBe(true);
    expect(keepTop(true, 400, 667)).toBe(true);
  });

  it('moves away when it would leave the list less than that', () => {
    expect(keepTop(true, 330, 430)).toBe(false);
    expect(keepTop(true, 401, 667)).toBe(false);
    expect(keepTop(true, 700, 932)).toBe(false);
  });

  it('is not kept before it has been measured', () => {
    expect(keepTop(true, 0, 932)).toBe(false);
  });
});
