import { useSyncExternalStore } from 'react';

/** The site's appearance. Shares its storage key with the docs page, so a choice made on one holds on the other. */
export type ThemePref = 'system' | 'light' | 'dark';

const KEY = 'anti-docs-theme';
const subs = new Set<() => void>();

function read(): ThemePref {
  try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : 'system'; } catch { return 'system'; }
}

let cur: ThemePref = typeof window === 'undefined' ? 'system' : read();

export function setTheme(p: ThemePref) {
  cur = p;
  const r = document.documentElement;
  if (p === 'system') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', p);
  try { localStorage.setItem(KEY, p); } catch { /* storage blocked: still applies for this visit */ }
  subs.forEach((f) => f());
}

export function useTheme() {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => cur, () => 'system' as ThemePref);
}

/** Whether the page is dark right now, whatever the preference. */
export function isDark() {
  const t = document.documentElement.getAttribute('data-theme');
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
}
