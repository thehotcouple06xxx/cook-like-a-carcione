import { scale, show, val } from '../quantities';

describe('val', () => {
  it('reads whole numbers, fractions and mixed amounts', () => {
    expect(val('2')).toBe(2);
    expect(val('½')).toBe(0.5);
    expect(val('1½')).toBe(1.5);
    expect(val('1 ¼')).toBe(1.25);
    expect(val('3/4')).toBe(0.75);
    expect(val('0.5')).toBe(0.5);
  });
});

describe('show', () => {
  it('writes kitchen fractions', () => {
    expect(show(1.5)).toBe('1½');
    expect(show(0.25)).toBe('¼');
    expect(show(2)).toBe('2');
    expect(show(0.99)).toBe('1');
    expect(show(0.01)).toBe('⅛');
    expect(show(12.5)).toBe('12½');
    expect(show(24)).toBe('24');
  });
});

describe('scale', () => {
  it('leaves a line alone at x1', () => {
    expect(scale('1 tsp kosher salt', 1)).toEqual({ q: '1', rest: ' tsp kosher salt' });
  });
  it('doubles and halves', () => {
    expect(scale('1 tsp kosher salt', 2).q).toBe('2');
    expect(scale('1½ cups flour', 2).q).toBe('3');
    expect(scale('½ tsp black pepper', 0.5).q).toBe('¼');
    expect(scale('2 large eggs', 4).q).toBe('8');
  });
  it('scales both ends of a range', () => {
    expect(scale('1 ribeye, 14–16 oz', 2)).toEqual({ q: '2', rest: ' ribeye, 14–16 oz' });
    expect(scale('14–16 oz ribeye', 2).q).toBe('28–32');
  });
  it('keeps lines with no amount', () => {
    expect(scale('Pinch of garlic powder', 4)).toEqual({ q: '', rest: 'Pinch of garlic powder' });
  });
});
