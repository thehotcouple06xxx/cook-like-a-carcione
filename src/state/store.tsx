/** Everything the person has saved on this device. Nothing leaves the phone. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { DEFAULT_TOOLS } from '@/core/kitchen';
import { DEFAULT_PROFILE, type DayItem, type Profile } from '@/core/macros';
import { newId, type MyRecipe } from '@/core/myRecipes';
import { isoDay } from '@/core/shopping';

const KEY = 'clac-state-v1';

export interface TargetText {
  kcal: string;
  p: string;
  c: string;
  f: string;
}
interface Data {
  favorites: string[];
  /** recipe id -> batches on the shopping list */
  list: Record<string, number>;
  /** recipe id -> cook day "YYYY-MM-DD" */
  cookDay: Record<string, string>;
  /** shopping items ticked off */
  have: string[];
  avoid: string[];
  pantry: string[];
  tools: string[];
  basics: boolean;
  target: TargetText;
  profile: Profile;
  day: { date: string; items: DayItem[] };
  /** Recipes the person added themselves. They never leave the phone. */
  mine: MyRecipe[];
}
const EMPTY: Data = {
  favorites: [], list: {}, cookDay: {}, have: [], avoid: [], pantry: [], tools: DEFAULT_TOOLS, basics: true,
  target: { kcal: '', p: '', c: '', f: '' }, profile: DEFAULT_PROFILE, day: { date: '', items: [] }, mine: [],
};

const toggle = (arr: string[], k: string) => (arr.includes(k) ? arr.filter((x) => x !== k) : [...arr, k]);

function useStore() {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<Data>(EMPTY);
  const loaded = useRef(false);

  /** Today's date, kept fresh when the app comes back to the front or midnight passes. */
  const [today, setToday] = useState(() => isoDay(new Date()));
  useEffect(() => {
    const refresh = () => setToday(isoDay(new Date()));
    const sub = AppState.addEventListener('change', (st) => st === 'active' && refresh());
    const timer = setInterval(refresh, 60_000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        const saved = v ? (JSON.parse(v) as Partial<Data>) : {};
        setData({ ...EMPTY, ...saved });
        // Saving starts only after a good read, so a failed read can never wipe what was saved.
        loaded.current = true;
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);

  const patch = useCallback((fn: (d: Data) => Partial<Data>) => setData((d) => ({ ...d, ...fn(d) })), []);

  const actions = useMemo(
    () => ({
      toggleFavorite: (id: string) => patch((d) => ({ favorites: toggle(d.favorites, id) })),
      toggleAvoid: (k: string) => patch((d) => ({ avoid: toggle(d.avoid, k) })),
      /** Adds with `mult` batches, or removes when already on the list. */
      toggleList: (id: string, mult = 1) =>
        patch((d) => {
          const list = { ...d.list };
          const cookDay = { ...d.cookDay };
          if (list[id]) {
            delete list[id];
            delete cookDay[id];
          } else list[id] = mult || 1;
          return { list, cookDay };
        }),
      setBatches: (id: string, mult: number) => patch((d) => (d.list[id] ? { list: { ...d.list, [id]: mult } } : {})),
      setCookDay: (id: string, day: string) =>
        patch((d) => {
          const cookDay = { ...d.cookDay };
          if (day) cookDay[id] = day;
          else delete cookDay[id];
          return { cookDay };
        }),
      toggleHave: (key: string) => patch((d) => ({ have: toggle(d.have, key) })),
      uncheckAll: () => patch(() => ({ have: [] })),
      clearList: () => patch(() => ({ list: {}, cookDay: {}, have: [] })),
      togglePantry: (id: string) => patch((d) => ({ pantry: toggle(d.pantry, id) })),
      clearPantry: () => patch(() => ({ pantry: [] })),
      toggleTool: (k: string) => patch((d) => ({ tools: toggle(d.tools, k) })),
      setTools: (tools: string[]) => patch(() => ({ tools })),
      setBasics: (basics: boolean) => patch(() => ({ basics })),
      setTarget: (target: TargetText) => patch(() => ({ target })),
      setProfile: (p: Partial<Profile>) => patch((d) => ({ profile: { ...d.profile, ...p } })),
      addToDay: (id: string, n: number) =>
        patch((d) => {
          const today = isoDay(new Date());
          const items = d.day.date === today ? d.day.items : [];
          return { day: { date: today, items: [...items, { id, n }] } };
        }),
      removeFromDay: (index: number) => patch((d) => ({ day: { ...d.day, items: d.day.items.filter((_, i) => i !== index) } })),
      clearDay: () => patch((d) => ({ day: { ...d.day, items: [] } })),
      /** Saves a new recipe (no id) or the changes to one the person already has. */
      saveMine: (r: Omit<MyRecipe, 'id'> & { id?: string }) =>
        patch((d) => {
          const id = r.id;
          if (id && d.mine.some((x) => x.id === id)) return { mine: d.mine.map((x) => (x.id === id ? { ...r, id } : x)) };
          return { mine: [...d.mine, { ...r, id: id ?? newId(d.mine) }] };
        }),
      /** Deletes one of the person's recipes and takes it off the list, favorites and today's log. */
      deleteMine: (id: string) =>
        patch((d) => {
          const list = { ...d.list };
          const cookDay = { ...d.cookDay };
          delete list[id];
          delete cookDay[id];
          return {
            mine: d.mine.filter((x) => x.id !== id),
            favorites: d.favorites.filter((x) => x !== id),
            list,
            cookDay,
            day: { ...d.day, items: d.day.items.filter((x) => x.id !== id) },
          };
        }),
    }),
    [patch],
  );

  return useMemo(
    () => ({
      ready,
      ...actions,
      today,
      favorites: new Set(data.favorites) as ReadonlySet<string>,
      avoid: new Set(data.avoid) as ReadonlySet<string>,
      have: new Set(data.have) as ReadonlySet<string>,
      pantry: new Set(data.pantry) as ReadonlySet<string>,
      tools: new Set(data.tools) as ReadonlySet<string>,
      list: data.list,
      cookDay: data.cookDay,
      basics: data.basics,
      target: data.target,
      profile: data.profile,
      mine: data.mine,
      /** Today's log; yesterday's is dropped. */
      dayItems: data.day.date === today ? data.day.items : [],
    }),
    [ready, actions, data, today],
  );
}

type Saved = ReturnType<typeof useStore>;
const Ctx = createContext<Saved | null>(null);

export function SavedProvider({ children }: { children: ReactNode }) {
  const value = useStore();
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useSaved(): Saved {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSaved outside SavedProvider');
  return v;
}
