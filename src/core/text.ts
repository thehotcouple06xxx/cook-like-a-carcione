/** Recipe text marks temperatures as <t>225°F</t>. Split it so a screen can style them. */
export interface TextPart {
  text: string;
  temp: boolean;
}

export function splitTemps(s: string): TextPart[] {
  const out: TextPart[] = [];
  const re = /<t>(.*?)<\/t>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ text: s.slice(last, m.index), temp: false });
    out.push({ text: m[1], temp: true });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ text: s.slice(last), temp: false });
  return out;
}

/** Recipe text without the temperature marks, for a screen reader to say. */
export function plainText(s: string): string {
  return splitTemps(s)
    .map((p) => p.text)
    .join('');
}

export const CONTAINS_LABEL: Record<string, string> = {
  dairy: 'Dairy', gluten: 'Gluten', egg: 'Egg', peanut: 'Peanut', treenut: 'Tree nuts', soy: 'Soy',
  sesame: 'Sesame', fish: 'Fish', shellfish: 'Shellfish', pork: 'Pork', beef: 'Beef', poultry: 'Poultry',
  alcohol: 'Alcohol', mushroom: 'Mushroom', onion: 'Onion', beans: 'Beans', cilantro: 'Cilantro',
  apple: 'Apple', spicy: 'Spicy',
};
export const DIET_LABEL: Record<string, string> = {
  vegetarian: 'Vegetarian', vegan: 'Vegan', glutenfree: 'Gluten-free', dairyfree: 'Dairy-free',
};

export function portionLabel(p: number): string {
  return p === 0.5 ? '½' : p === 1.5 ? '1½' : String(p);
}

/** A value from a recipe's "at a glance" row, by its label ("Serves", "Total"). */
export function glance(r: { g: [string, string][] }, key: string): string {
  return r.g.find((x) => x[0] === key)?.[1] ?? '';
}
