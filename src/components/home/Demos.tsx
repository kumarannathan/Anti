import { useEffect, useRef, useState, type CSSProperties, type DragEvent } from 'react';
import { themeBg, themeVars } from '../../lib/themes';
import { useInView, useLoop, useReducedMotion } from '../../lib/hooks';
import { reveal } from '../../lib/reveal';
import { Head } from './Bits';
import { Fv, Page, SPACES, Sidebar, SpaceGlyph, Win, type MockSpace } from './Mock';

/* ---------------------------------------------------------------- Spaces */

function SpaceCard({ space, on, step, onPick, i }: { space: MockSpace; on: boolean; step: number; onPick: () => void; i: number }) {
  const active = on ? step % 3 : 0;
  return (
    <button type="button" className={`an-scard${on ? ' on' : ''}`} style={{ ...themeVars(space.theme), '--bg': themeBg(space.theme), '--i': i } as CSSProperties}
      aria-pressed={on} aria-label={`${space.name} space`} onClick={onPick}>
      <span className="an-scard-tag"><SpaceGlyph id={space.id} />{space.name}</span>
      <span className="an-scard-line">{space.line}</span>
      <span className="an-scard-mini">
        <span className="an-scard-favs">{space.favs.slice(0, 3).map((f, k) => <i key={k}><img src={f} alt="" /></i>)}</span>
        <span className="an-scard-name"><SpaceGlyph id={space.id} />{space.name}</span>
        {space.tabs.slice(0, 3).map((t, k) => <span key={t.title} className={`an-row${k === active ? ' on' : ''}`}><Fv tab={t} /><span>{t.title}</span></span>)}
        <span className="an-sb-foot">{SPACES.map((s) => <span key={s.id} className={s.id === space.id ? 'on' : ''}><SpaceGlyph id={s.id} /></span>)}</span>
      </span>
    </button>
  );
}

export function Spaces() {
  const ref = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(false);
  // while nobody has picked one, the highlight moves through the spaces; the selected card cycles its tabs
  useLoop(ref, [[() => setStep((s) => s + 1), 2200], [() => setStep((s) => s + 1), 2200], [() => { setStep(0); if (!picked) setCur((c) => (c + 1) % 3); }, 2200]]);
  return (
    <section className="an-sec" id="spaces" aria-labelledby="sp-h">
      <div className="an-wrap">
        <Head id="sp-h" sub="Each space has its own pinned tabs, favorites and color. Swipe with two fingers to go between them, and each one remembers where you left off." link={['How spaces work', './docs/#/spaces']}>
          Every part of your day, <span className="an-inline-dots" aria-hidden="true">{SPACES.map((s) => <i key={s.id} style={{ background: themeBg(s.theme) }} />)}</span> <em>in its own space.</em>
        </Head>
        <div className="an-seg" role="group" aria-label="Show a space" ref={reveal} data-reveal>
          {SPACES.map((s, i) => (
            <button key={s.id} type="button" aria-pressed={cur === i} onClick={() => { setPicked(true); setCur(i); setStep(0); }}>
              <i style={{ background: themeBg(s.theme) }} />{s.name}
            </button>
          ))}
        </div>
        <div className="an-scards" ref={(el) => { (ref as { current: HTMLDivElement | null }).current = el; reveal(el); }} data-reveal>
          {SPACES.map((s, i) => <SpaceCard key={s.id} space={s} i={i} on={cur === i} step={step} onPick={() => { setPicked(true); setCur(i); setStep(0); }} />)}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Split view */

type Mode = 'one' | 'side' | 'stack' | 'four';
const MODES: [Mode, string][] = [['one', 'One page'], ['side', 'Side by side'], ['stack', 'Stacked'], ['four', 'Four up']];
const COUNT: Record<Mode, number> = { one: 1, side: 2, stack: 2, four: 4 };
// pane rectangles in percent: [left, top, width, height]
const RECTS: Record<Mode, [number, number, number, number][]> = {
  one: [[0, 0, 100, 100], [50, 0, 50, 100], [0, 50, 50, 50], [50, 50, 50, 50]],
  side: [[0, 0, 50, 100], [50, 0, 50, 100], [0, 50, 50, 50], [50, 50, 50, 50]],
  stack: [[0, 0, 100, 50], [0, 50, 100, 50], [0, 50, 50, 50], [50, 50, 50, 50]],
  four: [[0, 0, 50, 50], [50, 0, 50, 50], [0, 50, 50, 50], [50, 50, 50, 50]],
};

const SplitIcon = ({ m }: { m: Mode }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <rect x="3" y="4" width="14" height="12" rx="2.4" />
    {m === 'side' && <path d="M10 4v12" />}{m === 'stack' && <path d="M3 10h14" />}{m === 'four' && <path d="M10 4v12M3 10h14" />}
  </svg>
);

export function Split() {
  const space = SPACES[1];
  const [mode, setMode] = useState<Mode>('side');
  const [panes, setPanes] = useState([0, 1, 2, 3]);
  const [focus, setFocus] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const [zone, setZone] = useState<'right' | 'bottom' | null>(null);
  const n = COUNT[mode];

  // a tab already on screen gets the focus; any other swaps into the focused pane
  const pickTab = (i: number) => {
    const at = panes.indexOf(i);
    if (at < n) { setFocus(at); return; }
    setPanes((p) => { const next = [...p], j = next.indexOf(i); [next[j], next[focus]] = [next[focus], next[j]]; return next; });
  };
  const over = (e: DragEvent<HTMLDivElement>) => {
    if (drag === null) return;
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    setZone(y - 0.5 > x - 0.5 ? 'bottom' : 'right');
  };
  const drop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const i = drag ?? Number(e.dataTransfer.getData('text/plain'));
    setDrag(null); setZone(null);
    if (Number.isNaN(i)) return;
    const nextMode: Mode = mode === 'one' ? (zone === 'bottom' ? 'stack' : 'side') : 'four';
    const slot = COUNT[nextMode] - 1;
    setPanes((p) => { const rest = p.filter((x) => x !== i); rest.splice(Math.min(slot, rest.length), 0, i); return rest; });
    setMode(nextMode); setFocus(slot);
  };

  return (
    <section className="an-sec band" id="split" aria-labelledby="split-h">
      <div className="an-wrap">
        <Head id="split-h" sub="Drag a tab onto the page you're reading. Two pages fit side by side or stacked, and up to four share one window, each with its own back button.">
          Two pages, <span className="an-inline-split" aria-hidden="true"><i /><i /></span> <em>one window.</em>
        </Head>
        <div className="an-seg" role="group" aria-label="Split layout" ref={reveal} data-reveal>
          {MODES.map(([m, l]) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); setFocus((f) => Math.min(f, COUNT[m] - 1)); }}><SplitIcon m={m} />{l}</button>)}
        </div>
        <div className="an-stage" ref={reveal} data-reveal>
          <Win theme={space.theme} sidebar={<Sidebar space={space} active={panes[focus]} onTab={pickTab} onDragTab={setDrag} />}>
            <div className={`an-panes${drag !== null ? ' dragging' : ''}`} onDragOver={over} onDragLeave={() => setZone(null)} onDrop={drop}>
              {panes.map((tabI, k) => {
                const [l, tp, w, h] = RECTS[mode][k], shown = k < n;
                return (
                  <div key={tabI} className={`an-pane${shown ? '' : ' off'}${shown && n > 1 && focus === k ? ' focus' : ''}`}
                    style={{ left: `${l}%`, top: `${tp}%`, width: `${w}%`, height: `${h}%` }} onClick={() => shown && setFocus(k)} aria-hidden={!shown}>
                    <Page tab={space.tabs[tabI]} />
                  </div>
                );
              })}
              {zone && <div className={`an-drop ${zone}`} aria-hidden="true" />}
            </div>
          </Win>
        </div>
        <p className="an-try" ref={reveal} data-reveal>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 9.5V4.8a1.3 1.3 0 0 1 2.6 0V9m0-1.2a1.3 1.3 0 0 1 2.6 0V9.5m0-.6a1.3 1.3 0 0 1 2.6 0v3.4A4.7 4.7 0 0 1 10.6 17h-.9a4.7 4.7 0 0 1-3.6-1.7L4 12.6a1.3 1.3 0 0 1 2-1.7l1.5 1.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Try it: drag a tab from the sidebar onto the page, or click a tab to show it in the highlighted pane.
        </p>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Privacy */

const TRACKERS: [string, string][] = [
  ['adserver.js', 'Ad'], ['pixel.gif', 'Tracker'], ['analytics.js', 'Tracker'], ['sponsored-recipes', 'Ad'], ['fingerprint.min.js', 'Tracker'],
  ['autoplay-video-ad', 'Ad'], ['session-replay.js', 'Tracker'], ['retarget.js', 'Tracker'], ['share-buttons.js', 'Tracker'],
];

const ON: string[] = ['Block ads and trackers', 'Strip tracking from copied links', 'Encrypt passwords with your Keychain', 'Touch ID to copy a password', 'No analytics or crash reports', 'No account'];

export function Privacy() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, 0.35);
  const reduce = useReducedMotion();
  const [count, setCount] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setCount(TRACKERS.length); return; }
    setCount(0);
    let i = 0;
    const id = window.setInterval(() => { i++; setCount(i); if (i >= TRACKERS.length) clearInterval(id); }, 340);
    return () => clearInterval(id);
  }, [inView, reduce, run]);

  return (
    <section className="an-sec band" id="privacy" aria-labelledby="pri-h">
      <div className="an-wrap">
        <Head id="pri-h" sub="Ads and trackers are blocked from the start with EasyList, EasyPrivacy and uBlock Origin's filters. Turn it off for a site with the shield in the top bar.">
          Private <span className="an-count" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M10 2.8l5.6 2.1v4.4c0 3.6-2.4 6.4-5.6 7.9-3.2-1.5-5.6-4.3-5.6-7.9V4.9z" fill="currentColor" /></svg>{count}</span> <em>from the first page.</em>
        </Head>
        <div className="an-priv" ref={ref}>
          <div className="an-pcard" ref={reveal} data-reveal>
            <h3>A recipe page with nine ads and trackers on it.</h3>
            <div className="an-tracklist">
              <div className="an-trackbar"><span>breadnotes.blog</span><b>{count} blocked</b></div>
              <ul>
                {TRACKERS.map(([n, k], i) => <li key={n} className={i < count ? 'gone' : ''}><span>{n}</span><small>{i < count ? 'Blocked' : k}</small></li>)}
              </ul>
            </div>
            <button type="button" className="an-replay" onClick={() => setRun((r) => r + 1)}>Replay</button>
          </div>
          <div className="an-pcard mid" ref={reveal} data-reveal style={{ '--d': '90ms' } as CSSProperties}>
            <span className="an-zero">0</span>
            <h3>Anti servers your browsing goes through</h3>
            <p>There isn't one. History, passwords and settings are files on your Mac, and Anti only goes online for the pages you open.</p>
          </div>
          <div className="an-pcard" ref={reveal} data-reveal style={{ '--d': '180ms' } as CSSProperties}>
            <h3>On from the start</h3>
            <ul className="an-toggles">{ON.map((t) => <li key={t}><span>{t}</span><i aria-hidden="true" /></li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  );
}
