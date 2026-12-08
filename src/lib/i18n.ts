import { useSyncExternalStore } from 'react';

export type Lang = 'en' | 'it';

const KEY = 'anti-lang';
const subs = new Set<() => void>();

function read(): Lang {
  try {
    return localStorage.getItem(KEY) === 'it' ? 'it' : 'en';
  } catch {
    return 'en';
  }
}

let current: Lang = typeof window === 'undefined' ? 'en' : read();
if (typeof document !== 'undefined') document.documentElement.lang = current;

export function setLang(next: Lang) {
  current = next;
  if (typeof document !== 'undefined') document.documentElement.lang = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* ignore blocked storage */
  }
  subs.forEach((fn) => fn());
}

export function useLang(): Lang {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => current,
    () => 'en' as Lang,
  );
}
