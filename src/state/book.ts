/** The cookbook plus the recipes this person added, as one list. */
import { useMemo } from 'react';

import { buildFamilies, familyIndex } from '@/core/families';
import { toRecipe } from '@/core/myRecipes';
import type { Recipe } from '@/core/types';
import { RECIPES } from '@/data/cookbook';
import { FAMILY_SEEDS } from '@/data/families';
import { useSaved } from './store';

// The cookbook's families never change while the app runs.
export const FAMILIES = buildFamilies(RECIPES, FAMILY_SEEDS);
export const FAMILY_OF = familyIndex(FAMILIES);

export function useBook() {
  const { mine } = useSaved();
  return useMemo(() => {
    const own = mine.map(toRecipe);
    const all: Recipe[] = own.length ? [...own, ...RECIPES] : RECIPES;
    const map = new Map(all.map((r) => [r.id, r]));
    return { all, own, byId: (id: string | undefined) => (id ? map.get(id) : undefined) };
  }, [mine]);
}
