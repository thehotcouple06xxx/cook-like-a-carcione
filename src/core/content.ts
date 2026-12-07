/** Checks content/recipes.json before it is trusted. Returns a list of problems (empty = good). */
import type { Cookbook } from './types';

export function checkCookbook(data: unknown): string[] {
  const errs: string[] = [];
  const d = data as Partial<Cookbook>;
  if (!d || typeof d !== 'object') return ['not an object'];
  if (typeof d.edition !== 'string') errs.push('edition missing');
  if (!Array.isArray(d.chapters) || !d.chapters.length) errs.push('chapters missing');
  if (!Array.isArray(d.recipes) || !d.recipes.length) return errs.concat('recipes missing');
  const chapters = new Set((d.chapters ?? []).map((c) => c[0]));
  const ids = new Set<string>();
  for (const r of d.recipes) {
    const at = r?.id ?? '(no id)';
    if (!/^R\d{3}$/.test(r.id ?? '')) errs.push(`${at}: bad id`);
    if (ids.has(r.id)) errs.push(`${at}: duplicate id`);
    ids.add(r.id);
    if (!r.title) errs.push(`${at}: no title`);
    if (!chapters.has(r.ch)) errs.push(`${at}: unknown chapter "${r.ch}"`);
    if (!Array.isArray(r.f)) errs.push(`${at}: f missing`);
    if (!Array.isArray(r.g) || r.g.length < 3) errs.push(`${at}: at-a-glance rows missing`);
    if (!Array.isArray(r.ing) || !r.ing.length || r.ing.some((g) => !Array.isArray(g[1]))) errs.push(`${at}: ingredients missing`);
    if (!Array.isArray(r.steps) || !r.steps.length || r.steps.some((s) => s.length !== 2)) errs.push(`${at}: steps missing`);
    if (!Array.isArray(r.heat)) errs.push(`${at}: heat missing`);
    if (typeof r.store !== 'string') errs.push(`${at}: storage missing`);
    if (r.serving && r.serving.length !== 5) errs.push(`${at}: serving must have 5 parts`);
    if (r.photo && !r.photoCredit) errs.push(`${at}: photo without credit`);
    if (r.single && r.single.type !== 'scale' && r.single.type !== 'batch') errs.push(`${at}: bad single type`);
  }
  return errs;
}
