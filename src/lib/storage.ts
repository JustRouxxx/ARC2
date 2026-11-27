import { useCallback, useEffect, useRef, useState } from 'react';

const PREFIX = 'arc:';

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* stockage indisponible (navigation privée) : l'app continue sans sauvegarde */
  }
}

/** État React persistant dans le stockage local de l'iPhone (aucun serveur). */
export function useLocalState<T>(key: string, initial: T | (() => T), migrate?: (v: T) => T) {
  const [value, setValue] = useState<T>(() => {
    const init = typeof initial === 'function' ? (initial as () => T)() : initial;
    const stored = readJSON<T>(key, init);
    return migrate ? migrate(stored) : stored;
  });
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    writeJSON(key, value);
  }, [key, value]);
  const set = useCallback((v: T | ((p: T) => T)) => setValue(v), []);
  return [value, set] as const;
}
