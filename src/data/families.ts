import type { FamilySeed } from '@/core/families';

/**
 * TEMPORARY. Which cookbook recipes are versions of the same dish, until the Cooking
 * project's recipes carry `family` and `familyNote` themselves (docs/CONTENT_REQUESTS.md,
 * row 3). Ids only: no recipe text lives here. Delete an entry once the content has it.
 */
export const FAMILY_SEEDS: FamilySeed[] = [
  { name: 'Mac and Cheese', ids: ['R192', 'R013', 'R189', 'R336'] },
  { name: 'Chili', ids: ['R019', 'R062', 'R073', 'R169', 'R217'] },
  { name: 'Burgers', ids: ['R076', 'R323', 'R051', 'R216'] },
  { name: 'Fried Rice', ids: ['R078', 'R290', 'R220', 'R338'] },
  { name: 'Meatloaf', ids: ['R017', 'R041', 'R280'] },
  { name: 'Meatballs', ids: ['R132', 'R178', 'R021', 'R070'] },
  { name: 'Pancakes', ids: ['R057', 'R259', 'R261'] },
  { name: 'Tacos', ids: ['R079', 'R136', 'R291', 'R199', 'R232'] },
];
