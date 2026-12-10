import { SCROLL_START, SLOP, trackScroll, type ScrollTrack } from '../hideOnScroll';

const H = 300;
const run = (ys: number[], pinned = false, from: ScrollTrack = SCROLL_START) => ys.reduce((t, y) => trackScroll(t, y, H, pinned), from);

describe('hide the top of a list while scrolling', () => {
  it('starts shown and stays shown for small moves', () => {
    expect(SCROLL_START.shown).toBe(true);
    expect(run([5, 10, 15]).shown).toBe(true);
  });

  it('stays shown until the list has moved past the header height', () => {
    expect(run([100, 200, 290]).shown).toBe(true);
    expect(run([100, 200, 290, 340]).shown).toBe(false);
  });

  it('comes back after scrolling up by more than the slop, not before', () => {
    const down = run([200, 400, 600]);
    expect(down.shown).toBe(false);
    expect(run([600 - SLOP + 4], false, down).shown).toBe(false);
    expect(run([590, 600 - SLOP - 2], false, down).shown).toBe(true);
  });

  it('hides again only after a real move down', () => {
    const up = run([200, 400, 600, 560, 520]);
    expect(up.shown).toBe(true);
    expect(run([530], false, up).shown).toBe(true);
    expect(run([530, 560], false, up).shown).toBe(false);
  });

  it('always shows at the very top, also during the bounce', () => {
    const down = run([200, 400, 600]);
    expect(run([0], false, down).shown).toBe(true);
    expect(run([-30], false, down).shown).toBe(true);
  });

  it('stays shown while the search box has the keyboard', () => {
    expect(run([200, 400, 600], true).shown).toBe(true);
  });
});
