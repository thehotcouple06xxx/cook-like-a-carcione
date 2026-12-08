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
  // Siblings in the cookbook for families that the added batches name (content/additions).
  { name: 'Chicken and Dumplings', ids: ['R046'] },
  { name: 'Queso Dip', ids: ['R121'] },
  { name: 'Quesadillas', ids: ['R258', 'R103', 'R165'] },
  { name: 'Buffalo Chicken', ids: ['R211', 'R276', 'R098', 'R318'] },
  { name: 'Baked Oatmeal', ids: ['R266'] },
  { name: 'Chicken Pasta', ids: ['R198', 'R050', 'R133'] },
  { name: 'Chicken Caesar', ids: ['R006', 'R161', 'R335'] },
  { name: 'Chicken Pot Pie', ids: ['R043'] },
  { name: 'Sliders', ids: ['R156', 'R083', 'R195'] },
  { name: 'Cheesecake', ids: ['R030', 'R090'] },
  { name: 'Skillet Cookie', ids: ['R089'] },
  { name: 'Grilled Cheese', ids: ['R228'] },
  { name: 'Sausage Tortellini', ids: ['R205'] },
  { name: 'Chicken Sausage Orzo', ids: ['R214'] },
  { name: 'Sesame Chicken', ids: ['R349', 'R124', 'R126'] },
  { name: 'Breakfast Burritos', ids: ['R056'] },
  { name: 'Chicken Tenders', ids: ['R084'] },
  { name: 'Patty Melts', ids: ['R183'] },
  { name: 'Lasagna', ids: ['R131', 'R230', 'R342'] },
  { name: 'Enchiladas', ids: ['R137', 'R222'] },
  { name: 'Burritos', ids: ['R209', 'R027', 'R029'] },
  { name: 'Pulled Pork', ids: ['R036'] },
  { name: 'Stuffed Peppers', ids: ['R143'] },
  { name: 'Whole Chicken', ids: ['R123'] },
  { name: 'Biscuits', ids: ['R299'] },
  { name: 'Pizza', ids: ['R082', 'R229', 'R152', 'R263'] },
  { name: 'Popcorn', ids: ['R086'] },
  { name: 'Ribs', ids: ['R039', 'R117', 'R244'] },
  { name: 'BBQ Sauce', ids: ['R108'] },
];
