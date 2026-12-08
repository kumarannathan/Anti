import { useEffect, useState, type CSSProperties } from 'react';
import { Logo } from '../Icons';
import { Shot } from '../Shot';
import { CloudShader } from '../ui/cloud-shader';
import { useSkyColors } from '../Sky';
import { isDark, setTheme, useTheme } from '../../lib/theme';
import { reveal } from '../../lib/reveal';
import { LOGOS, MEDIA, mediaUrl } from '../../media';
import { SITE } from '../../site';
import { Arrow } from './Bits';

const LINKS: [string, string][] = [['#spaces', 'Spaces'], ['#features', 'Features'], ['#privacy', 'Privacy'], ['./docs/', 'Docs'], ['./community/', 'Community'], ['#faq', 'FAQ']];

function ThemeToggle() {
  useTheme();
  return (
    <button type="button" className="an-round" aria-label="Switch light or dark" onClick={() => setTheme(isDark() ? 'light' : 'dark')}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M10 3.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" /></svg>
    </button>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', close);
    return () => removeEventListener('keydown', close);
  }, [open]);
  return (
    <header className={`an-nav${open ? ' open' : ''}`}>
      <a className="an-logo" href="#top" aria-label="Anti, back to top"><Logo />Anti</a>
      <nav className="an-links" aria-label="Sections">{LINKS.map(([h, l]) => <a key={h} href={h}>{l}</a>)}</nav>
      <div className="an-nav-end">
        <ThemeToggle />
        <a className="an-btn light sm" href="./waitlist/">Join the waitlist</a>
        <button type="button" className="an-round an-menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d={open ? 'M5.5 5.5l9 9M14.5 5.5l-9 9' : 'M4 7h12M4 13h12'} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
        </button>
      </div>
      <nav className="an-sheet" aria-label="Sections" hidden={!open}>
        {LINKS.map(([h, l]) => <a key={h} href={h} onClick={() => setOpen(false)}>{l}</a>)}
        <a href="./waitlist/" onClick={() => setOpen(false)}>Join the waitlist</a>
      </nav>
    </header>
  );
}

function HeroMedia() {
  const video = mediaUrl(MEDIA.heroVideo), poster = mediaUrl(MEDIA.heroPoster);
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (video && !reduce) return <video className="shot" src={video} poster={poster || undefined} autoPlay muted loop playsInline aria-label="Anti in use: switching spaces, splitting a page and finding a tab" />;
  if (poster) return <img className="shot" src={poster} alt="Anti, with tabs in a sidebar beside a page" width={2000} height={1250} />;
  return <Shot name="main" priority alt="Anti with a dark sidebar: favorites, a Reading folder of Wikipedia tabs and a Today list, next to a Wikipedia article" />;
}

export function Hero() {
  const sky = useSkyColors();
  return (
    <section className="an-hero" id="top" aria-labelledby="hero-h">
      <div className="an-sky" aria-hidden="true">
        <CloudShader className="relative h-full w-full" skyTopColor={sky.top} skyBottomColor={sky.bottom} cloudColor={sky.cloud} />
      </div>
      <Nav />
      <div className="an-hero-copy">
        <a className="an-badge" href="./waitlist/"><span>Beta</span>Waitlist now open<i><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10m0 0l-4-4m4 4l-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></i></a>
        <p className="an-eyebrow">The open-source browser for Mac</p>
        <h1 id="hero-h">A calm little browser <em>for the Mac.</em></h1>
        <p className="an-lede">Tabs live in a sidebar, each part of your day gets its own space, and ads and trackers are gone before the page loads.</p>
        <div className="an-cta"><a className="an-btn dark" href="./waitlist/">Join the waitlist<Arrow /></a></div>
        <p className="an-fine">Free · Open source · Invite-only beta · {SITE.minMac} and later</p>
      </div>
      <div className="an-hero-shot">
        <div className="an-frame">
          <HeroMedia />
        </div>
      </div>
    </section>
  );
}

const IMPORTS: [keyof typeof LOGOS, string, string][] = [
  ['arc', 'Arc', '#fc5f5f'], ['chrome', 'Chrome', '#4285f4'], ['brave', 'Brave', '#fb542b'], ['edge', 'Edge', '#1b9de2'], ['safari', 'Safari', '#1e88e5'],
];

// Things Anti does today, for the moving strip under the import row. Dots use the sidebar theme accents.
const CHIPS: [string, string][] = [
  ['Spaces', '#8e8ef0'], ['Split view', '#7dd3fc'], ['⌘T command bar', '#4ade80'], ['Ads blocked', '#ffd166'], ['Trackers blocked', '#ff8ac8'],
  ['Folders', '#f6a04d'], ['Today tabs', '#6a5cff'], ['Twelve themes', '#f3d9ff'], ['Clean links', '#8ab4f8'], ['Passwords in your Keychain', '#b0703c'],
  ['Touch ID to copy a password', '#2d6cdf'], ['Profiles', '#0f9d68'], ['Import from Arc', '#fc5f5f'],
];

export function Imports() {
  return (
    <section className="an-imports" aria-labelledby="imp-h">
      <p id="imp-h" ref={reveal} data-reveal>Bring your spaces, pinned tabs, bookmarks and passwords from</p>
      <ul className="an-browsers" ref={reveal} data-reveal style={{ '--d': '80ms' } as CSSProperties}>
        {IMPORTS.map(([id, name, c]) => (
          <li key={id}>
            {LOGOS[id] ? <img src={mediaUrl(LOGOS[id])} alt="" loading="lazy" decoding="async" /> : <i style={{ background: c }}>{name[0]}</i>}
            {name}
          </li>
        ))}
      </ul>
      <div className="an-marquee" aria-label="What Anti does">
        <ul>
          {[0, 1].map((copy) => CHIPS.map(([t, c]) => (
            <li key={`${copy}${t}`} aria-hidden={copy === 1 || undefined}><i style={{ background: c }} />{t}</li>
          )))}
        </ul>
      </div>
    </section>
  );
}
