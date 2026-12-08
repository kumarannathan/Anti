import { useEffect, useState } from 'react';

/** public/downloads/latest.json, written by the app's `npm run release:site`. */
export interface Release {
  version: string;
  file: string;
  /** Same-origin path or an absolute URL (e.g. GitHub Releases); used as given. */
  url: string;
  size: number;
  sha256: string;
  arch: string;
  minMac: string;
  signed: string;
  notarized: boolean;
  date: string;
}

// fetched once per page load and shared by every download button; no-store so a new release shows up immediately
let pending: Promise<Release | null> | null = null;

function valid(r: unknown): r is Release {
  const o = r as Release;
  return !!o && typeof o.version === 'string' && !!o.version && typeof o.url === 'string' && !!o.url && typeof o.size === 'number';
}

function load(): Promise<Release | null> {
  pending ??= fetch(`${import.meta.env.BASE_URL}downloads/latest.json`, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => (valid(j) ? { ...j, notarized: j.notarized === true } : null))
    .catch(() => null);
  return pending;
}

/** The latest release, or null before it loads and when there isn't one (the site then shows its pre-release state). */
export function useRelease() {
  const [rel, set] = useState<Release | null>(null);
  useEffect(() => { let on = true; load().then((r) => { if (on) set(r); }); return () => { on = false; }; }, []);
  return rel;
}

export const sizeMB = (bytes: number) => `${Math.round(bytes / 1e6)} MB`;
/** "11.0" → "macOS 11", "12.3" → "macOS 12.3" */
export const macName = (v: string) => `macOS ${String(v || '11').replace(/\.0$/, '')}`;
export const archName = (a: string) => (a === 'arm64' ? 'Apple Silicon' : a === 'x64' ? 'Intel' : 'Apple Silicon and Intel');
