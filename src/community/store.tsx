import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Backend, Mine } from './backend';
import type { Me, Notice, Post, Release } from './types';

export type JoinMode = 'join' | 'post' | 'edit' | 'save';

export interface Ctx {
  backend: Backend;
  me: Me | null;
  posts: Post[] | null;
  mine: Mine;
  notices: Notice[];
  releases: Release[] | null;
  /** Why the page is running on the preview, when it is. */
  previewWhy: string | null;
  /** Opens the join sheet, then runs `then` once they have a name. 'post' words it for something about to be posted. */
  requireMe: (then?: () => void, mode?: 'join' | 'post') => void;
  /** Opens the join sheet to change name or color ('edit'), or to turn an anonymous account into a real one ('save'). */
  openJoin: (mode: 'edit' | 'save') => void;
  joinMode: JoinMode | null;
  closeJoin: (joined: boolean) => void;
}

const C = createContext<Ctx | null>(null);
export const useCommunity = () => { const c = useContext(C); if (!c) throw new Error('outside the community'); return c; };

/** Picks the backend: Firestore when it answers, otherwise the in-browser preview (with the reason, for the banner). */
export async function boot(): Promise<{ backend: Backend; previewWhy: string | null }> {
  const params = new URLSearchParams(location.search);
  if (params.has('preview')) return { backend: (await import('./local')).createLocal(), previewWhy: 'You asked for the preview.' };
  try {
    const { createFirestore } = await import('./firestore');
    const { backend, probe } = createFirestore(params.has('emulator'));
    await probe();
    return { backend, previewWhy: null };
  } catch (e) {
    const code = (e as { code?: string }).code ?? '';
    const why = code === 'permission-denied' ? "The community database isn't set up yet." : "The community database couldn't be reached.";
    return { backend: (await import('./local')).createLocal(), previewWhy: why };
  }
}

export function Provider({ backend, previewWhy, children }: { backend: Backend; previewWhy: string | null; children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [mine, setMine] = useState<Mine>({ votes: new Set(), follows: new Set() });
  const [notices, setNotices] = useState<Notice[]>([]);
  const [releases, setReleases] = useState<Release[] | null>(null);
  const [join, setJoin] = useState<{ mode: JoinMode; then?: () => void } | null>(null);

  useEffect(() => {
    const offs = [backend.onMe(setMe), backend.watchPosts(setPosts), backend.watchMine(setMine), backend.watchNotices(setNotices), backend.watchReleases(setReleases)];
    return () => offs.forEach((f) => f());
  }, [backend]);

  const value: Ctx = {
    backend, me, posts, mine, notices, releases, previewWhy,
    requireMe: (then, mode = 'join') => { if (me?.hasProfile) then?.(); else setJoin({ mode, then }); },
    openJoin: (mode) => setJoin({ mode }),
    joinMode: join?.mode ?? null,
    closeJoin: (joined) => { const then = join?.then; setJoin(null); if (joined) then?.(); },
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}

/** Runs an action, keeping its error for the UI and a busy flag while it runs. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true); setError('');
    try { await fn(); return true; }
    catch (e) { setError(friendlyError(e)); return false; }
    finally { setBusy(false); }
  };
  return { busy, error, setError, run };
}

export function friendlyError(e: unknown) {
  const code = (e as { code?: string }).code ?? '';
  if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') return "That way of signing in isn't switched on yet. Try another.";
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') return "That email and password don't match.";
  if (code === 'auth/email-already-in-use' || code === 'auth/credential-already-in-use' || code === 'auth/account-exists-with-different-credential') return 'That email already has an account. Sign in instead.';
  if (code === 'auth/weak-password') return 'Use at least 6 characters for the password.';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return 'The Google window closed before you finished.';
  if (code === 'auth/popup-blocked') return 'Your browser blocked the Google window. Allow pop-ups and try again.';
  if (code === 'auth/unauthorized-domain') return "Google sign-in isn't set up for this address yet.";
  if (code === 'auth/too-many-requests') return 'Too many tries. Wait a minute and try again.';
  if (code === 'permission-denied') return "That didn't go through. You may need to join again.";
  if (code === 'unavailable' || code === 'auth/network-request-failed') return "You're offline. Try again when you're connected.";
  return (e as Error)?.message || 'Something went wrong. Try again.';
}
