/** The cookbook plus the recipes this person added, as one list. */
import { useMemo } from 'react';

import { toRecipe } from '@/core/myRecipes';
import type { Recipe } from '@/core/types';
import { RECIPES } from '@/data/cookbook';
import { useSaved } from './store';

export function useBook() {
  const { mine } = useSaved();
  return useMemo(() => {
    const own = mine.map(toRecipe);
    const all: Recipe[] = own.length ? [...own, ...RECIPES] : RECIPES;
    const map = new Map(all.map((r) => [r.id, r]));
    return { all, own, byId: (id: string | undefined) => (id ? map.get(id) : undefined) };
  }, [mine]);
}
