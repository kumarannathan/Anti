import { useEffect, useMemo, useRef, useState } from 'react';
import { GROUPS, HOME_CARDS, PAGES, pageBySlug, type Page } from './content';
import { Logo } from '../components/Icons';

/* ---------- routing: #/page or #/page/section (a plain hash, so any static host works) ---------- */
function parse(): { slug: string; section: string | null } {
  const [, slug = 'home', section = null] = location.hash.replace(/^#/, '').split('/');
  return { slug: pageBySlug(slug) ? slug : 'home', section };
}
function useRoute() {
  const [route, set] = useState(parse);
  useEffect(() => { const on = () => set(parse()); addEventListener('hashchange', on); return () => removeEventListener('hashchange', on); }, []);
  return route;
}

/* ---------- light / dark / system, remembered per browser ---------- */
type Mode = 'system' | 'light' | 'dark';
function useMode(): [Mode, (m: Mode) => void] {
  const [mode, setMode] = useState<Mode>(() => { try { return (localStorage.getItem('anti-docs-theme') as Mode) || 'system'; } catch { return 'system'; } });
  useEffect(() => {
    const r = document.documentElement;
    if (mode === 'system') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', mode);
    try { localStorage.setItem('anti-docs-theme', mode); } catch { /* storage blocked: still works for this visit */ }
  }, [mode]);
  return [mode, setMode];
}

/* ---------- search over titles, descriptions and section headings ---------- */
interface Hit { page: Page; section?: { id: string; title: string }; score: number }
function search(q: string): Hit[] {
  const t = q.trim().toLowerCase();
  if (!t) return PAGES.filter((p) => p.slug !== 'home').slice(0, 8).map((page) => ({ page, score: 0 }));
  const words = t.split(/\s+/), hits: Hit[] = [];
  const score = (s: string) => { const l = s.toLowerCase(); return words.every((w) => l.includes(w)) ? (l.startsWith(t) ? 3 : 2) : 0; };
  for (const page of PAGES) {
    const ps = Math.max(score(page.title) * 2, score(page.description));
    if (ps) hits.push({ page, score: ps + 1 });
    for (const s of page.sections) { const ss = score(s.title); if (ss) hits.push({ page, section: s, score: ss }); }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 12);
}

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const hits = useMemo(() => search(q), [q]);
  useEffect(() => { if (open) { setQ(''); setSel(0); setTimeout(() => input.current?.focus(), 0); } }, [open]);
  useEffect(() => setSel(0), [q]);
  if (!open) return null;
  const go = (h: Hit) => { location.hash = `#/${h.page.slug}${h.section ? '/' + h.section.id : ''}`; onClose(); };
  return (
    <div className="d-search-bd" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="d-search" role="dialog" aria-modal="true" aria-label="Search the docs">
        <input ref={input} id="docs-search" value={q} placeholder="Search the docs…" autoComplete="off" spellCheck={false}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose();
            else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(hits.length - 1, s + 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
            else if (e.key === 'Enter' && hits[sel]) go(hits[sel]);
          }} />
        <div className="d-hits" role="listbox">
          {hits.length ? hits.map((h, i) => (
            <button key={h.page.slug + (h.section?.id ?? '')} role="option" aria-selected={i === sel} className={i === sel ? 'on' : undefined}
              onMouseMove={() => setSel(i)} onClick={() => go(h)}>
              <span className="t">{h.section ? h.section.title : h.page.title}</span>
              <span className="s">{h.section ? h.page.title : h.page.description}</span>
            </button>
          )) : <p className="d-empty">No pages match “{q}”.</p>}
        </div>
        <div className="d-search-foot"><span><kbd>↑</kbd><kbd>↓</kbd> choose</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div>
      </div>
    </div>
  );
}

/* ---------- "On this page": highlights the section being read ---------- */
function useActiveSection(page: Page) {
  const [active, set] = useState<string | null>(page.sections[0]?.id ?? null);
  useEffect(() => {
    set(page.sections[0]?.id ?? null);
    const els = page.sections.map((s) => document.getElementById(s.id)).filter((x): x is HTMLElement => !!x);
    if (!els.length) return;
    const io = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) set(vis[0].target.id);
    }, { rootMargin: '-80px 0px -65% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [page]);
  return active;
}

const ORDER = PAGES;
const ModeIcon = ({ m }: { m: Mode }) => m === 'light'
  ? <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="10" cy="10" r="3.4" /><path d="M10 2.5v1.8M10 15.7v1.8M2.5 10h1.8M15.7 10h1.8M4.7 4.7l1.3 1.3M14 14l1.3 1.3M4.7 15.3L6 14M14 6l1.3-1.3" /></svg>
  : m === 'dark'
    ? <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M16 12.4A6.5 6.5 0 0 1 7.6 4a6.5 6.5 0 1 0 8.4 8.4z" /></svg>
    : <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><rect x="3" y="4" width="14" height="10" rx="2" /><path d="M7.5 17h5M10 14v3" /></svg>;

export default function DocsApp() {
  const { slug, section } = useRoute();
  const page = pageBySlug(slug) ?? PAGES[0];
  const [mode, setMode] = useMode();
  const [searching, setSearching] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const active = useActiveSection(page);
  const idx = ORDER.indexOf(page), prev = ORDER[idx - 1], next = ORDER[idx + 1];

  useEffect(() => { document.title = page.slug === 'home' ? 'Anti Docs' : `${page.title} · Anti Docs`; }, [page]);
  // land on the section in the link, or the top of a new page
  useEffect(() => {
    setNavOpen(false);
    const el = section ? document.getElementById(section) : null;
    if (el) el.scrollIntoView({ block: 'start' }); else scrollTo(0, 0);
  }, [slug, section]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearching((s) => !s); }
      else if (e.key === '/' && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); setSearching(true); }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, []);

  const site = `${import.meta.env.BASE_URL}../`;
  return (
    <div className={`d-shell${navOpen ? ' nav-open' : ''}`}>
      <aside className="d-side" aria-label="Documentation">
        <div className="d-brand">
          <a href="#/home" className="d-logo"><Logo />Anti docs</a>
          <button className="d-ib d-close" onClick={() => setNavOpen(false)} aria-label="Close menu">✕</button>
        </div>
        <button className="d-searchbtn" onClick={() => setSearching(true)}>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="9" cy="9" r="5.2" /><path d="M13 13l3.5 3.5" /></svg>
          Search<span><kbd>⌘</kbd><kbd>K</kbd></span>
        </button>
        <nav className="d-nav">
          {GROUPS.map((g) => (
            <div key={g} className="d-group">
              <p>{g}</p>
              {PAGES.filter((p) => p.group === g).map((p) => (
                <a key={p.slug} href={`#/${p.slug}`} className={p === page ? 'on' : undefined} aria-current={p === page ? 'page' : undefined}>{p.title}</a>
              ))}
            </div>
          ))}
        </nav>
        <div className="d-sidefoot">
          <a href={site} className="d-back">← anti website</a>
          <div className="d-mode" role="group" aria-label="Theme">
            {(['light', 'system', 'dark'] as Mode[]).map((m) => (
              <button key={m} className={mode === m ? 'on' : undefined} onClick={() => setMode(m)} aria-label={`${m} theme`} aria-pressed={mode === m} title={m[0].toUpperCase() + m.slice(1)}><ModeIcon m={m} /></button>
            ))}
          </div>
        </div>
      </aside>
      <div className="d-scrim" onClick={() => setNavOpen(false)} />

      <div className="d-main">
        <header className="d-mobilebar">
          <button className="d-ib" onClick={() => setNavOpen(true)} aria-label="Open menu">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M3.5 6h13M3.5 10h13M3.5 14h13" /></svg>
          </button>
          <a href="#/home" className="d-logo"><Logo />Anti docs</a>
          <button className="d-ib" onClick={() => setSearching(true)} aria-label="Search">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><circle cx="9" cy="9" r="5.2" /><path d="M13 13l3.5 3.5" /></svg>
          </button>
        </header>

        <div className="d-body">
          <article className="d-article" key={page.slug}>
            {page.slug !== 'home' && <p className="d-eyebrow">{page.group}</p>}
            <h1>{page.title}</h1>
            <p className="d-desc">{page.description}</p>
            {page.sections.length > 1 && (
              <details className="d-toc-inline">
                <summary>On this page</summary>
                {page.sections.map((s) => <a key={s.id} href={`#/${page.slug}/${s.id}`}>{s.title}</a>)}
              </details>
            )}
            {page.intro && <div className="d-intro">{page.intro}</div>}
            {page.slug === 'home' && (
              <div className="d-cards">
                {HOME_CARDS.map((c) => { const p = pageBySlug(c.slug); return p && (
                  <a key={c.slug} href={`#/${c.slug}`} className="d-card"><b>{p.title}</b><span>{c.blurb}</span><i>{p.group}</i></a>
                ); })}
              </div>
            )}
            {page.sections.map((s) => (
              <section key={s.id} id={s.id} className="d-sec">
                <h2><a href={`#/${page.slug}/${s.id}`} className="d-anchor" aria-label={`Link to ${s.title}`}>#</a>{s.title}</h2>
                {s.body}
              </section>
            ))}
            <nav className="d-pager" aria-label="Previous and next">
              {prev ? <a href={`#/${prev.slug}`} className="prev"><span>Previous</span><b>{prev.title}</b></a> : <span />}
              {next ? <a href={`#/${next.slug}`} className="next"><span>Next</span><b>{next.title}</b></a> : <span />}
            </nav>
          </article>

          {page.sections.length > 1 && (
            <aside className="d-toc" aria-label="On this page">
              <p>On this page</p>
              {page.sections.map((s) => <a key={s.id} href={`#/${page.slug}/${s.id}`} className={active === s.id ? 'on' : undefined}>{s.title}</a>)}
            </aside>
          )}
        </div>
      </div>
      <SearchDialog open={searching} onClose={() => setSearching(false)} />
    </div>
  );
}
