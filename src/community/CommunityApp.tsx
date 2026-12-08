import { useEffect, useRef, useState } from 'react';
import { Footer } from '../components/Footer';
import { Logo } from '../components/Icons';
import { isDark, setTheme, useTheme } from '../lib/theme';
import { Admin } from './Admin';
import { Coming, Feed, WhatsNew } from './Pages';
import { PostPage } from './PostPage';
import { JoinSheet, ShareSheet } from './Sheets';
import { useCommunity } from './store';
import { Avatar, ago, useHash } from './ui';

const TABS: [string, string][] = [['/', 'Ideas & feedback'], ['/coming', "What's coming"], ['/new', "What's new"]];
const site = `${import.meta.env.BASE_URL}../`;

function Bell() {
  const { notices, backend } = useCommunity();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const unread = notices.filter((n) => !n.read);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener('mousedown', away);
    return () => removeEventListener('mousedown', away);
  }, [open]);
  const toggle = () => { const next = !open; setOpen(next); if (!next && unread.length) backend.markRead(unread.map((n) => n.id)).catch(() => {}); };
  const what = { reply: 'replied', followed: 'commented', team: 'posted an update', status: 'changed the status', shipped: 'shipped it' };
  return (
    <div className="cm-pop" ref={ref}>
      <button type="button" className="an-round" aria-label={`Notifications${unread.length ? `, ${unread.length} new` : ''}`} aria-expanded={open} onClick={toggle}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.5a4.5 4.5 0 0 0-4.5 4.5v2.6L4 13.5h12l-1.5-2.9V8A4.5 4.5 0 0 0 10 3.5zM8.2 15.5a1.9 1.9 0 0 0 3.6 0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
        {unread.length > 0 && <span className="cm-badge">{unread.length}</span>}
      </button>
      {open && (
        <div className="cm-popover" role="dialog" aria-label="Notifications">
          <h2>Notifications</h2>
          {notices.length === 0 ? <p className="cm-dim">Replies, team updates and status changes on posts you follow show up here.</p> : (
            <ul>{notices.map((n) => (
              <li key={n.id} className={n.read ? '' : 'new'}>
                <a href={`#/p/${n.postId}`} onClick={() => setOpen(false)}>
                  <span><b>{n.fromName}</b> {what[n.kind]} on <b>{n.postTitle}</b></span>
                  {n.text && <small>{n.text}</small>}
                  <em>{ago(n.createdAt)}</em>
                </a>
              </li>
            ))}</ul>
          )}
        </div>
      )}
    </div>
  );
}

function MeMenu() {
  const { me, backend, requireMe, openJoin } = useCommunity();
  const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener('mousedown', away);
    return () => removeEventListener('mousedown', away);
  }, [open]);
  if (!me?.hasProfile) return <button type="button" className="an-btn ghost sm" onClick={() => requireMe()}>Join</button>;
  return (
    <div className="cm-pop" ref={ref}>
      <button type="button" className="cm-mebtn" aria-label={`Signed in as ${me.name}`} aria-expanded={open} onClick={() => setOpen(!open)}><Avatar name={me.name} i={me.avatar} team={me.team} size={34} /></button>
      {open && (
        <div className="cm-popover small" role="menu">
          <p><b>{me.name}</b>{me.team && <span className="cm-dim"> · Anti team</span>}<br /><span className="cm-dim">{me.anonymous ? 'Anonymous' : me.email ?? 'Signed in'}</span></p>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); openJoin('edit'); }}>Change name or color</button>
          {me.anonymous && <button type="button" role="menuitem" onClick={() => { setOpen(false); openJoin('save'); }}>Sign in to keep your posts</button>}
          {me.team && <a role="menuitem" href="#/admin" onClick={() => setOpen(false)}>Team board</a>}
          <button type="button" role="menuitem" onClick={() => { setOpen(false); if (!me.anonymous || confirm("You're anonymous, so you can't sign back in to these posts. Sign out?")) backend.signOut(); }}>Sign out</button>
        </div>
      )}
          </div>
  );
}

function ThemeToggle() {
  useTheme();
  return (
    <button type="button" className="an-round" aria-label="Switch light or dark" onClick={() => setTheme(isDark() ? 'light' : 'dark')}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M10 3.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" /></svg>
    </button>
  );
}

export default function CommunityApp() {
  const { previewWhy, joinMode, me, backend } = useCommunity();
  const route = useHash();
  const [share, setShare] = useState(false);
  const openShare = () => setShare(true);
  const tab = route.startsWith('/coming') ? '/coming' : route.startsWith('/new') ? '/new' : route.startsWith('/admin') ? '/admin' : '/';
  const postId = /^\/p\/([\w-]+)/.exec(route)?.[1];
  const adminId = /^\/admin\/([\w-]+)/.exec(route)?.[1] ?? null;

  return (
    <div className="an cm">
      <header className="cm-head">
        <a className="an-logo" href={site}><Logo />Anti</a>
        <a className="cm-home" href="#/">Community</a>
        <nav className="cm-tabs" aria-label="Community">
          {TABS.map(([h, l]) => <a key={h} href={`#${h}`} aria-current={tab === h && !postId ? 'page' : undefined}>{l}</a>)}
          {me?.team && <a href="#/admin" aria-current={tab === '/admin' ? 'page' : undefined}>Board</a>}
        </nav>
        <div className="cm-headend">
          <ThemeToggle />
          {me?.hasProfile && <Bell />}
          <MeMenu />
          <button type="button" className="an-btn dark sm cm-sharebtn" onClick={openShare}>Share an idea</button>
        </div>
      </header>
      {previewWhy && (
        <div className="cm-banner" role="status">
          <b>Preview.</b> {previewWhy} What you post is kept in this browser only.
          {backend.previewReset && <button type="button" className="cm-link" onClick={() => backend.previewReset?.()}>Start over</button>}
        </div>
      )}
      <main className="cm-main">
        <div className="cm-view" key={postId ? `p-${postId}` : tab}>
          {postId ? <PostPage id={postId} /> : tab === '/coming' ? <Coming /> : tab === '/new' ? <WhatsNew /> : tab === '/admin' ? <Admin open={adminId} /> : <Feed onShare={openShare} />}
        </div>
      </main>
      <Footer base={site} inCommunity />
      {share && <ShareSheet onClose={() => setShare(false)} onDone={(id) => { setShare(false); location.hash = `#/p/${id}`; }} />}
      {joinMode && <JoinSheet />}
    </div>
  );
}
