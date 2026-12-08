import { useRef, useState, type ReactNode } from 'react';
import { Shot, shotUrl, type ShotName } from './Shot';
import { Cards, type Card } from './ui/interface-crafts-cards';
import { StickyScroll } from './ui/sticky-scroll-reveal';
import { useLoop } from '../lib/hooks';

function Feature({ id, title, text, children }: { id?: string; title: string; text: string; children: ReactNode }) {
  return (
    <section className="feat panel" id={id} aria-label={title}>
      <div className="split-head"><h2>{title}</h2><p className="sub">{text}</p></div>
      <div className="feat-shot">{children}</div>
    </section>
  );
}

const SPACES = [
  { name: 'Personal', dot: '#2a2440', shot: 'main' as const, alt: 'The Personal space: a dark purple sidebar' },
  { name: 'Work', dot: '#e2d2bb', shot: 'work' as const, alt: 'The Work space: a light sand-colored sidebar with its own favorites and tabs' },
];

/** Personal and Work, the same window: switches on its own while on screen until someone picks one. */
function Spaces() {
  const ref = useRef<HTMLDivElement>(null);
  const [cur, set] = useState(0);
  const [picked, setPicked] = useState(false);
  useLoop(ref, [[() => {}, 3800], [() => set((c) => 1 - c), 0]], !picked);
  return (
    <div ref={ref}>
      <div className="seg" role="group" aria-label="Show a space">
        {SPACES.map((s, i) => (
          <button key={s.name} type="button" aria-pressed={cur === i} onClick={() => { setPicked(true); set(i); }}>
            <i style={{ background: s.dot }} />{s.name}
          </button>
        ))}
      </div>
      <div className="stack">
        {SPACES.map((s, i) => <div key={s.name} className={cur === i ? 'on' : ''} aria-hidden={cur !== i}><Shot name={s.shot} alt={s.alt} /></div>)}
      </div>
    </div>
  );
}

const pic = (name: ShotName) => <img src={shotUrl(name, 1100)} alt="" loading="lazy" className="h-50 w-full rounded-xl object-cover object-left-top" />;
const fade = (c: string) => <div className={`h-50 w-full rounded-xl bg-linear-to-r ${c}`}></div>;

// the source's five colors and positions, with Anti's features on them
const CARDS: Card[] = [
  { title: 'Spaces', description: 'A sidebar for each part of your day, with its own pins, favorites and color.', skeleton: pic('work'), className: 'bg-orange-500 [&_h2]:text-white', config: { y: -20, x: 0, rotate: -15, zIndex: 2 } },
  { title: 'Split view', description: 'Drag a tab onto the page. Up to four fit side by side.', skeleton: pic('split'), className: 'bg-stone-200 [&_h2]:text-neutral-900 [&_p]:text-black', config: { y: 20, x: 180, rotate: 8, zIndex: 3 } },
  { title: 'Command bar', description: '⌘T finds a tab you already have open, in any space.', skeleton: pic('command'), className: 'bg-blue-500 [&_h2]:text-white', config: { y: -80, x: 360, rotate: -5, zIndex: 4 } },
  { title: 'No ads, no trackers', description: "Blocked from the start with EasyList, EasyPrivacy and uBlock Origin's filters.", skeleton: fade('from-purple-600 to-purple-600/40'), className: 'bg-purple-500 [&_h2]:text-white', config: { y: 20, x: 540, rotate: 12, zIndex: 5 } },
  { title: 'Bring your Arc', description: 'Spaces, pins, favorites and passwords from Arc, Chrome, Brave, Edge or Safari.', skeleton: fade('from-neutral-950 to-neutral-950/40'), className: 'bg-neutral-900 [&_h2]:text-white', config: { y: 20, x: 720, rotate: -5, zIndex: 6 } },
];

// Content for the sticky scroll reveal — Anti's main features, with real screenshots as the sticky panel
const SCROLL_FEATURES = [
  {
    title: 'Spaces',
    description: 'Separate sidebars for separate things, each with its own pins, favorites and color. Swipe with two fingers to switch. Each space remembers its own open tab.',
    content: (
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-md">
        <img src={shotUrl('work', 2000)} alt="The Work space" className="h-full w-full object-cover object-left-top" />
      </div>
    ),
  },
  {
    title: 'Split view',
    description: 'Drag a tab from the sidebar onto the left, right, top or bottom of the page. Up to four panes fit side by side, each with its own back button. Double-click a divider to reset.',
    content: (
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-md">
        <img src={shotUrl('split', 2000)} alt="Split view: two tabs side by side" className="h-full w-full object-cover object-left-top" />
      </div>
    ),
  },
  {
    title: 'Command bar',
    description: '⌘T looks through the tabs you already have open, in every space, so you stop opening duplicates. Type a URL or search, or fuzzy-jump to anything in your sidebar.',
    content: (
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-md">
        <img src={shotUrl('command', 2000)} alt="Command bar matching open tabs" className="h-full w-full object-cover object-left-top" />
      </div>
    ),
  },
  {
    title: 'No ads, no trackers',
    description: "Blocked from the start with EasyList, EasyPrivacy and uBlock Origin's filters. Turn it off per site with the shield in the top bar. No extension needed.",
    content: (
      <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(to_bottom_right,#7c3aed,#6366f1)] text-white">
        <div className="text-center">
          <div className="text-4xl mb-2">🛡</div>
          <div className="text-sm font-medium opacity-80">Ads and trackers blocked natively</div>
        </div>
      </div>
    ),
  },
  {
    title: 'Bring your browser',
    description: 'Import spaces, pins, favorites, bookmarks and passwords from Arc, Chrome, Brave, Edge or Safari. The first launch walks you through it.',
    content: (
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-md">
        <img src={shotUrl('main', 2000)} alt="Anti with imported sidebar" className="h-full w-full object-cover object-left-top" />
      </div>
    ),
  },
];

export function Features() {
  return (
    <div className="features" id="features">
      <section className="panel" aria-labelledby="scroll-feat-h" style={{ padding: 'clamp(32px, 5vw, 60px) clamp(14px, 3vw, 40px)' }}>
        <div className="split-head" style={{ marginBottom: 'clamp(16px, 3vw, 32px)' }}>
          <h2 id="scroll-feat-h">Built for focus</h2>
          <p className="sub">Scroll through the features.</p>
        </div>
        <StickyScroll
          content={SCROLL_FEATURES}
          contentClassName="rounded-xl"
        />
      </section>

      <Feature title="Spaces" text="Separate sidebars for separate things, each with its own pins, favorites and color. Swipe with two fingers to switch. Each space remembers its own open tab.">
        <Spaces />
      </Feature>
      <Feature title="Split view" text="Drag a tab onto the page you're reading. Up to four fit side by side, each with its own back button.">
        <Shot name="split" alt="Two tabs side by side in one window: a Wikipedia article and an MDN page" />
      </Feature>
      <Feature title="Command bar" text="⌘T looks through the tabs you already have open, in every space, so you stop opening duplicates.">
        <Shot name="command" alt="The command bar over a page, matching two open tabs for the word typo, one of them in the Work space" />
      </Feature>

      <section className="more panel" aria-labelledby="more-h">
        <div className="split-head"><h2 id="more-h">What's in the beta</h2><p className="sub">Click a card.</p></div>
        <Cards items={CARDS} />
      </section>
    </div>
  );
}
