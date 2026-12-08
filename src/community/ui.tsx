import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AVATARS, KIND_LABEL, STATUS_LABEL, type Kind, type Post, type Status } from './types';
import { useCommunity } from './store';

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
export function ago(ms: number, now = Date.now()) {
  const s = Math.round((ms - now) / 1000), a = Math.abs(s);
  if (a < 45) return 'just now';
  if (a < 3600) return rtf.format(Math.round(s / 60), 'minute');
  if (a < 86400) return rtf.format(Math.round(s / 3600), 'hour');
  if (a < 86400 * 30) return rtf.format(Math.round(s / 86400), 'day');
  if (a < 86400 * 365) return rtf.format(Math.round(s / 86400 / 30), 'month');
  return rtf.format(Math.round(s / 86400 / 365), 'year');
}
export const fullDate = (ms: number) => new Date(ms).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' });
export const shortDate = (ms: number) => new Date(ms).toLocaleDateString('en', { month: 'short', day: 'numeric' });

export function Avatar({ name, i, team, size = 28 }: { name: string; i: number; team?: boolean; size?: number }) {
  return (
    <span className={`cm-av${team ? ' team' : ''}`} style={{ width: size, height: size, fontSize: size * 0.42, background: AVATARS[i % AVATARS.length] }} aria-hidden="true">
      {(name.trim()[0] || '?').toUpperCase()}
    </span>
  );
}

export const TeamBadge = () => (
  <span className="cm-teambadge" title="Works on Anti">
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l1.6 1.2 2-.1.6 1.9 1.6 1.2-.6 1.9.6 1.9-1.6 1.2-.6 1.9-2-.1L8 14.5l-1.6-1.2-2 .1-.6-1.9-1.6-1.2.6-1.9-.6-1.9 1.6-1.2.6-1.9 2 .1z" fill="currentColor" /><path d="M5.6 8.2l1.6 1.6 3.2-3.4" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    Anti team
  </span>
);

export const StatusPill = ({ s }: { s: Status }) => <span className={`cm-status s-${s}`}><i />{STATUS_LABEL[s]}</span>;
export const KindChip = ({ k }: { k: Kind }) => <span className={`cm-kind k-${k}`}>{KIND_LABEL[k]}</span>;

/** The vote button. Signed-out visitors get the join sheet first; the vote lands once they've picked a name. */
export function VoteButton({ post, big }: { post: Post; big?: boolean }) {
  const { backend, mine, requireMe } = useCommunity();
  const on = mine.votes.has(post.id);
  const [pending, setPending] = useState<boolean | null>(null);
  const shown = pending ?? on;
  const count = post.votes + (pending === null || pending === on ? 0 : pending ? 1 : -1);
  const toggle = () => requireMe(async () => {
    const next = !shown;
    setPending(next);
    try { await backend.vote(post, next); } catch { /* the count settles back to the server's */ } finally { setPending(null); }
  });
  return (
    <button type="button" className={`cm-vote${shown ? ' on' : ''}${big ? ' big' : ''}`} aria-pressed={shown} aria-label={`${shown ? 'Remove your vote' : 'Vote'} (${count} votes)`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(); }}>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5l4.5 5.5h-3V12.5h-3V9h-3z" fill="currentColor" /></svg>
      <b>{count}</b>
    </button>
  );
}

/** A dialog that traps focus loosely (first field focused, Escape closes) and closes on a backdrop click. */
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const first = ref.current?.querySelector<HTMLElement>('input,textarea,button:not(.cm-x)');
    first?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && [...document.querySelectorAll('.cm-modal')].pop() === ref.current) close.current(); };
    addEventListener('keydown', key);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', key); document.body.style.overflow = overflow; prev?.focus?.(); };
  }, []);
  return (
    <div className="cm-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`cm-modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <button type="button" className="cm-x" aria-label="Close" onClick={onClose}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg></button>
        {children}
      </div>
    </div>
  );
}

export function useHash() {
  const [h, set] = useState(() => location.hash.slice(1) || '/');
  useEffect(() => {
    let last = location.hash.slice(1) || '/';
    // opening a card on the board keeps the board where it is; every other route starts at the top
    const on = () => { const next = location.hash.slice(1) || '/'; if (!(next.startsWith('/admin') && last.startsWith('/admin'))) window.scrollTo({ top: 0 }); last = next; set(next); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return h;
}

export const Empty = ({ children }: { children: ReactNode }) => <div className="cm-empty">{children}</div>;
export const Loading = () => <div className="cm-loading" aria-label="Loading"><i /><i /><i /></div>;
