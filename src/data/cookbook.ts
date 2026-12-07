import type { Cookbook, Recipe } from '@/core/types';
import { PHOTOS } from './photos';

// The Cooking project's file, bundled so the app works with no signal.
export const BOOK = require('../../content/recipes.json') as Cookbook;
export const RECIPES: Recipe[] = BOOK.recipes;
const BY_ID = new Map(RECIPES.map((r) => [r.id, r]));

export function recipeById(id: string | undefined): Recipe | undefined {
  return id ? BY_ID.get(id) : undefined;
}
export function photoFor(r: Recipe): number | undefined {
  return r.photo ? PHOTOS[r.id] : undefined;
}
