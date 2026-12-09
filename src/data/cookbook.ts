import type { Cookbook, Recipe } from '@/core/types';
import { PHOTOS } from './photos';

// The Cooking project's file, bundled so the app works with no signal.
export const BOOK = require('../../content/recipes.json') as Cookbook;
/**
 * Recipes added on the owner's word (D-013) that the Cooking project has not yet taken into
 * its own file: same shape, all Draft, no photos. They move into recipes.json with the next
 * edition and these files are then deleted. Checked by `npm run content`.
 */
const ADDED: Recipe[] = [
  ...(require('../../content/additions/2026-12-07-saved-collection.json') as Recipe[]),
  ...(require('../../content/additions/2026-12-07-new-batch.json') as Recipe[]),
];
export const RECIPES: Recipe[] = [...BOOK.recipes, ...ADDED];
const BY_ID = new Map(RECIPES.map((r) => [r.id, r]));

export function recipeById(id: string | undefined): Recipe | undefined {
  return id ? BY_ID.get(id) : undefined;
}
export function photoFor(r: Recipe): number | undefined {
  return r.photo ? PHOTOS[r.id] : undefined;
}
