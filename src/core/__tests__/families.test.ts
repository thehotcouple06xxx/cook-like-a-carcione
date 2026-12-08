import { buildFamilies, familyIndex, foldRail, memberLine, timeRange, visibleMembers } from '../families';
import type { Recipe } from '../types';

const r = (id: string, extra: Partial<Recipe> = {}): Recipe => ({
  id, ch: 'Sides', title: id, status: 'Draft', f: [], head: '', g: [], ing: [], steps: [], heat: [], store: '', log: '', ...extra,
});

describe('families', () => {
  const recipes = [r('A', { time: 20 }), r('B', { family: 'Chili', time: 90 }), r('C', { time: 45, contains: ['dairy'] }), r('D', { family: 'Chili' }), r('E')];
  const fams = buildFamilies(recipes, [{ name: 'Mac', ids: ['A', 'C'] }, { name: 'Lonely', ids: ['E'] }, { name: 'Other', ids: ['B'] }]);

  it('builds from seeds and from the recipe itself, and needs two members', () => {
    expect(fams.map((f) => [f.name, f.recipes.map((x) => x.id)])).toEqual([['Mac', ['A', 'C']], ['Chili', ['B', 'D']]]);
  });
  it("lets the recipe's own family win over a seed", () => {
    expect(familyIndex(fams).get('B')?.name).toBe('Chili');
    expect(familyIndex(fams).get('E')).toBeUndefined();
  });
  it('hides versions the person cannot eat', () => {
    expect(visibleMembers(fams[0], new Set(['dairy'])).map((x) => x.id)).toEqual(['A']);
    expect(visibleMembers(fams[0], new Set())).toHaveLength(2);
  });
  it('gives a time range', () => {
    expect(timeRange(fams[0].recipes)).toBe('20 min to 45 min');
    expect(timeRange(fams[1].recipes)).toBe('1 hr 30 min');
    expect(timeRange([r('X')])).toBe('');
  });
  it('describes a member', () => {
    expect(memberLine(r('X', { time: 75 }))).toBe('Sides · 1 hr 15 min');
    expect(memberLine(r('X', { familyNote: ' Fastest. ' }))).toBe('Fastest.');
  });
  it('folds family mates in a row into one card and leaves singles alone', () => {
    const idx = familyIndex(fams);
    const row = foldRail([recipes[4], recipes[0], recipes[1], recipes[2]], idx);
    expect(row.map((x) => (x.kind === 'family' ? `F:${x.family.name}:${x.recipes.length}` : x.recipe.id))).toEqual(['E', 'F:Mac:2', 'B']);
  });
});
