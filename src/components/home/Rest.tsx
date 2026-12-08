import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Phone } from '../Phone';
import { shotUrl } from '../Shot';
import { THEMES, byName, themeBg } from '../../lib/themes';
import { useLoop } from '../../lib/hooks';
import { reveal } from '../../lib/reveal';
import { MEDIA, mediaUrl } from '../../media';
import { SITE } from '../../site';
import { Arrow, Head } from './Bits';
import { SPACES, Sidebar, Win } from './Mock';
export { Footer } from '../Footer';

/* ---------------------------------------------------------------- Details */

function Clip({ video, shot, alt }: { video: string; shot: 'split' | 'command'; alt: string }) {
  const v = mediaUrl(video);
  if (v) return <video src={v} poster={shotUrl(shot, 1100)} autoPlay muted loop playsInline aria-label={alt} />;
  return <img src={shotUrl(shot, 1100)} alt={alt} loading="lazy" decoding="async" />;
}

function Themes() {
  const [cur, setCur] = useState(byName('Midnight'));
  const space = { ...SPACES[0], theme: cur };
  return (
    <div className="an-themes">
      <Win theme={cur} sidebar={<Sidebar space={space} />} className="slim">
        <div className="an-sw" role="radiogroup" aria-label="Sidebar color">
          {THEMES.map((th) => (
            <button key={th.name} type="button" role="radio" aria-checked={th.name === cur.name} aria-label={th.name} title={th.name}
              style={{ background: themeBg(th), '--acc': th.accent } as CSSProperties} onClick={() => setCur(th)} />
          ))}
          <span>{cur.name}</span>
        </div>
      </Win>
    </div>
  );
}

const DIRTY = ['utm_source=newsletter', 'utm_medium=email', 'fbclid=IwAR2x9', 'si=Qk1'];

function CleanLink() {
  const ref = useRef<HTMLDivElement>(null);
  const [clean, setClean] = useState(false);
  useLoop(ref, [[() => setClean(false), 1800], [() => setClean(true), 2600]]);
  return (
    <div className={`an-clean${clean ? ' clean' : ''}`} ref={ref}>
      <div className="an-clean-url">
        <span>https://news.site/story/the-long-walk</span>
        <span className="q">?{DIRTY.map((d, i) => <span key={d}>{i ? '&' : ''}{d}</span>)}</span>
      </div>
      <span className="an-clean-tag">{clean ? 'Copied, without the tracking' : '⌘C'}</span>
    </div>
  );
}

function Detail({ title, children, media, wide }: { title: string; children: ReactNode; media: ReactNode; wide?: boolean }) {
  return (
    <article className={`an-detail${wide ? ' wide' : ''}`} ref={reveal} data-reveal>
      <div className="an-detail-media">{media}</div>
      <h3>{title}</h3>
      <p>{children}</p>
    </article>
  );
}

export function Details() {
  return (
    <section className="an-sec" id="features" aria-labelledby="det-h">
      <div className="an-wrap">
        <Head id="det-h" link={['Everything in the docs', './docs/']}>The details <em>make the difference.</em></Head>
        <div className="an-details">
          <Detail title="Split view" media={<Clip video={MEDIA.splitVideo} shot="split" alt="Two tabs side by side in one window" />}>
            Up to four pages in one window, side by side or stacked. Drag a divider to resize it and double-click it to even things out.
          </Detail>
          <Detail title="Command bar" media={<Clip video={MEDIA.commandVideo} shot="command" alt="The command bar matching two open tabs" />}>
            ⌘T looks through the tabs you already have open, in every space, so you stop opening the same page twice.
          </Detail>
          <Detail title="Twelve sidebar colors" media={<Themes />}>
            Give each space its own color, from Midnight to Snow. The text in the sidebar adjusts to stay readable.
          </Detail>
          <Detail title="Clean links" media={<CleanLink />}>
            Copy a link and the campaign tags come off it: utm, fbclid, gclid and the rest. What you paste is just the page.
          </Detail>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Mobile and roadmap */

const NOW = ['Sidebar with folders and Today', 'Spaces', 'Split view', 'Command bar', 'Import from Arc, Chrome, Brave, Edge and Safari', 'Passwords and autofill', 'Ad and tracker blocking', 'Profiles'];
const NEXT = ['Signed, notarized Mac app', 'Find in page', 'Zoom', 'History', 'Save passwords as you sign in'];
const V1 = ['Anti for iPhone', 'Sync for spaces, pins and favorites', 'Open tabs from your other devices'];

export function Mobile() {
  const next = NEXT;
  return (
    <section className="an-sec band" id="roadmap" aria-labelledby="mob-h">
      <div className="an-wrap">
        <Head id="mob-h" sub="An iPhone app with the same spaces and sidebar is in the works. It arrives with Anti 1.0, along with sync between your phone and your Mac.">
          Anti, <em>on your phone next.</em>
        </Head>
        <div className="an-phones" ref={reveal} data-reveal>
          <Phone variant="personal" src={mediaUrl(MEDIA.phone1) || undefined} className="p1" />
          <Phone variant="work" src={mediaUrl(MEDIA.phone2) || undefined} className="p2" />
        </div>
        <p className="an-caption">Sketches of the phone app. It isn't out yet.</p>
        <div className="an-road">
          {([['Now', 'In the beta', NOW], ['Next', 'Before 1.0', next], ['1.0', 'Phone and sync', V1]] as [string, string, string[]][]).map(([tag, t, items], i) => (
            <div key={tag} className="an-road-col" ref={reveal} data-reveal style={{ '--d': `${i * 80}ms` } as CSSProperties}>
              <h3><span className={`an-tag t${i}`}>{tag}</span>{t}</h3>
              <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Coming from another browser */

type From = 'arc' | 'chrome' | 'brave' | 'edge' | 'safari';
const FROM: Record<From, { name: string; brings: string[]; diff: string[] }> = {
  arc: {
    name: 'Arc',
    brings: ['Spaces', 'Pinned tabs and folders', 'Favorites', 'Today tabs', 'Bookmarks', 'Passwords', 'Profiles'],
    diff: ['The same sidebar habits carry over: ⌘T, ⌘S, and a two-finger swipe between spaces.', 'Anti is open source and in active development.', 'There are no Boosts, Easels or Arc Max.'],
  },
  chrome: {
    name: 'Chrome',
    brings: ['Bookmarks', 'Passwords', 'Profiles', 'Settings'],
    diff: ['Same engine: Anti is built on Chromium, so sites work the way they do in Chrome.', 'Tabs live in a sidebar and are grouped into spaces.', "Chrome extensions don't work yet."],
  },
  brave: {
    name: 'Brave',
    brings: ['Bookmarks', 'Passwords', 'Profiles', 'Settings'],
    diff: ["Ad and tracker blocking is built in here too, with EasyList, EasyPrivacy and uBlock Origin's filters.", 'Tabs live in a sidebar and are grouped into spaces.', 'Nothing else is bundled: no wallet, no rewards.'],
  },
  edge: {
    name: 'Edge',
    brings: ['Bookmarks', 'Passwords', 'Profiles', 'Settings'],
    diff: ['Same engine, so sites behave the same.', 'There is no account to sign in to.', "Extensions don't work yet."],
  },
  safari: {
    name: 'Safari',
    brings: ['Bookmarks', 'Settings', 'Passwords, from a CSV you export in Safari'],
    diff: ['Anti uses Chromium rather than WebKit, so sites behave the way they do in Chrome.', 'Tabs live in a sidebar and are grouped into spaces.', 'Passwords are kept in a file encrypted with your Keychain.'],
  },
};

export function Compare() {
  const [cur, setCur] = useState<From>('arc');
  useEffect(() => {
    // footer links use #from-arc and friends: pick that browser and bring the section into view
    const go = () => {
      const m = /^#from-(\w+)$/.exec(location.hash);
      if (!m || !(m[1] in FROM)) return;
      setCur(m[1] as From);
      document.getElementById('compare')?.scrollIntoView({ behavior: 'smooth' });
    };
    go();
    addEventListener('hashchange', go);
    return () => removeEventListener('hashchange', go);
  }, []);
  const f = FROM[cur];
  return (
    <section className="an-sec" id="compare" aria-labelledby="cmp-h">
      <div className="an-wrap">
        <Head id="cmp-h" sub="The first launch finds your other browsers and brings over what it can. Your old browser stays exactly as it was.">
          Coming from <em>somewhere else?</em>
        </Head>
        <div className="an-seg wrap" role="tablist" aria-label="Your current browser" ref={reveal} data-reveal>
          {(Object.keys(FROM) as From[]).map((k) => (
            <button key={k} type="button" role="tab" aria-selected={cur === k} onClick={() => setCur(k)}>{FROM[k].name}</button>
          ))}
        </div>
        <div className="an-cmp" role="tabpanel" aria-label={`Switching from ${f.name}`} ref={reveal} data-reveal key={cur}>
          <div>
            <h3>Comes with you from {f.name}</h3>
            <ul className="an-checks">{f.brings.map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
          <div>
            <h3>What's different</h3>
            <ul className="an-notes">{f.diff.map((d) => <li key={d}>{d}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- FAQ */

const QUESTIONS: [string, string][] = [
  ['Which Macs does Anti run on?', 'Any Mac with macOS 11 or later, Apple Silicon or Intel. It is one download for both. There is no Windows or Linux version planned.'],
  ['Does Anti collect my data?', 'No. There is no account, no analytics and no crash reporting. Your tabs, spaces, history and passwords are files on your Mac.'],
  ['What is a space?', 'A sidebar of its own, with its own pinned tabs, favorites and color. Keep one for work and one for everything else, or one per project. Swipe with two fingers to move between them.'],
  ['Do websites work like they do in Chrome?', 'Yes. Anti is built on Chromium, the same engine as Chrome, Brave and Edge.'],
  ['Can I use my Chrome extensions?', 'Not yet. Ad and tracker blocking is built in, so you may not miss the one most people install.'],
  ['Is this Arc?', "No. Anti is independent and open source. It works like Arc's sidebar and can import your Arc spaces, but The Browser Company has nothing to do with it."],
  ['Does it sync?', 'Not yet. Sync arrives in 1.0, along with the iPhone app.'],
  ['How are my passwords stored?', 'In a file on your Mac, encrypted with a key that macOS keeps in your Keychain. Copying a password asks for Touch ID on Macs that have it.'],
];

function Qa({ q, a, open, onToggle, i }: { q: string; a: string; open: boolean; onToggle: () => void; i: number }) {
  return (
    <div className={`an-qa${open ? ' open' : ''}`}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={`qa-${i}`} id={`qq-${i}`} onClick={onToggle}>
          {q}<i aria-hidden="true" />
        </button>
      </h3>
      <div className="an-qa-a" id={`qa-${i}`} role="region" aria-labelledby={`qq-${i}`}><div><p>{a}</p></div></div>
    </div>
  );
}

export function Faq() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="an-sec" id="faq" aria-labelledby="faq-h">
      <div className="an-wrap narrow">
        <Head id="faq-h" link={['More in the docs', './docs/#/faq']}>Questions, <em>answered.</em></Head>
        <div className="an-faq" ref={reveal} data-reveal>
          {QUESTIONS.map(([q, a], i) => <Qa key={q} q={q} a={a} i={i} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Join waitlist */

export function Get() {
  return (
    <section className="an-sec band" id="get" aria-labelledby="get-h">
      <div className="an-wrap narrow">
        <Head id="get-h" sub="Answer a few quick questions and we'll send your Mac beta invite as soon as a spot opens.">
          Join the <em>waitlist.</em>
        </Head>
        <div className="an-get" ref={reveal} data-reveal>
          <div className="an-cta">
            <a className="an-btn dark" href="./waitlist/">Join the waitlist<Arrow /></a>
            {SITE.repo && <a className="an-btn ghost" href={SITE.repo}>Source code</a>}
          </div>
          <p className="an-fine">Free · Open source · Apple Silicon and Intel · {SITE.minMac} or later</p>
          <ul className="an-plats">
            <li><b>Mac</b><span>Apple Silicon and Intel · {SITE.minMac} or later</span><em className="ok">Waitlist open</em></li>
            <li><b>iPhone</b><span>With sync, in Anti 1.0</span><em>Coming</em></li>
            <li><b>Windows and Linux</b><span>Anti is a Mac app</span><em>Not planned</em></li>
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Floating waitlist CTA */

/** A small waitlist pill that floats at the bottom once the hero has scrolled away, and steps aside for the waitlist section. */
export function FloatingDownload() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const hero = document.getElementById('top'), get = document.getElementById('get'), foot = document.querySelector('.an-foot');
    if (!hero || !get) return;
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => seen.set(e.target, e.isIntersecting));
      setShow(!seen.get(hero) && !seen.get(get) && !(foot && seen.get(foot)));
    });
    [hero, get, foot].forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div className={`an-float${show ? ' on' : ''}`} aria-hidden={!show}>
      <a className="an-btn dark" href="./waitlist/" tabIndex={show ? 0 : -1}>Join the waitlist<Arrow /></a>
    </div>
  );
}
