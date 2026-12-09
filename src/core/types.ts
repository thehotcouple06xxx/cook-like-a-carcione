/** Shape of content/recipes.json. The Cooking project owns this file; never hand-edit it here. */
export type Pair = [string, string];
export type Triple = [string, string, string];

export interface PhotoCredit {
  by: string;
  lic: string;
  lurl: string;
  src: string;
}

export interface Single {
  type: 'scale' | 'batch';
  ing: string[];
  changes: string[];
}

export interface Recipe {
  id: string;
  ch: string;
  title: string;
  status: 'Draft' | 'Tested' | 'Favorite';
  tags?: string[];
  f: string[];
  meal?: string[];
  head: string;
  g: Pair[];
  ing: [string, string[]][];
  steps: Pair[];
  serving?: [string, number, number, number, number] | null;
  heat: string[];
  store: string;
  log: string;
  note?: string | null;
  upgrade?: string | null;
  history?: string | null;
  photo?: string | null;
  photoCredit?: PhotoCredit | null;
  single?: Single | null;
  swaps?: Triple[];
  contains?: string[];
  diet?: string[];
  alt?: Triple[];
  time?: number;
  serves?: number;
  date?: string;
  need?: string[][];
  eq?: { parts: string[][][]; alt: string[] } | null;
  /** Several ways to make one dish share a family name ("Mac and Cheese"). */
  family?: string;
  /** One line on what sets this version apart. */
  familyNote?: string;
}

export interface Cookbook {
  edition: string;
  chapters: Pair[];
  recipes: Recipe[];
  pantry?: { groups: string[]; items: Triple[] };
  tools?: Pair[];
}
