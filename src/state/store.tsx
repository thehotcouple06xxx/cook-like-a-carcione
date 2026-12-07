/** What the person has saved on this device. Nothing leaves the phone. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const KEY_FAV = 'clac-fav';

interface Saved {
  ready: boolean;
  favorites: ReadonlySet<string>;
  toggleFavorite: (id: string) => void;
}
const Ctx = createContext<Saved>({ ready: false, favorites: new Set(), toggleFavorite: () => {} });

export function SavedProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    AsyncStorage.getItem(KEY_FAV)
      .then((v) => {
        if (v) setFavorites(new Set(JSON.parse(v) as string[]));
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((old) => {
      const next = new Set(old);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      AsyncStorage.setItem(KEY_FAV, JSON.stringify([...next])).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo(() => ({ ready, favorites, toggleFavorite }), [ready, favorites, toggleFavorite]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useSaved = () => useContext(Ctx);
