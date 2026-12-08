import { useRef, useState } from 'react';
import { Logo } from './Icons';
import { Phone } from './Phone';
import { Sky, type SceneConfig } from './Sky';
import { Hero as FlowText } from './ui/wispr-flow-text-animation';
import { wave } from '../lib/paint';
import { SITE } from '../site';
import { Download, Install } from './Download';
import { useRelease } from '../lib/release';

const PRIVACY: [string, string][] = [
  ['No account', "Nothing to sign up for. No analytics, crash reports or update checks."],
  ['Ads and trackers blocked', "On from the start, using EasyList, EasyPrivacy and uBlock Origin's filters. Turn it off per site."],
  ['Passwords in your Keychain', 'Each saved login is encrypted with a key macOS keeps for Anti. Copying one asks for Touch ID on Macs that have it.'],
  ['Local files', 'Tabs, spaces, settings and passwords are files on your Mac. There is no Anti server.'],
];

export function Privacy() {
  return (
    <section className="sect" id="privacy" aria-labelledby="pri-h">
      <div className="split-head">
        <h2 id="pri-h">Private by default</h2>
        <p className="sub">Anti only goes online for the pages you open.</p>
      </div>
      <dl className="facts">{PRIVACY.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
    </section>
  );
}

const NOW = ['Sidebar with folders and Today', 'Spaces', 'Split view', 'Command bar', 'Import from Arc, Chrome, Brave, Edge and Safari', 'Passwords and autofill', 'Ad and tracker blocking', 'Profiles', 'Downloads'];
const NEXT = ['Signed, notarized Mac app', 'Find in page', 'Zoom', 'History', 'Save passwords as you sign in'];

export function Roadmap() {
  const rel = useRelease();
  const next = rel?.notarized ? NEXT.filter((t) => !t.startsWith('Signed')) : NEXT;
  return (
    <section className="sect panel" id="roadmap" aria-labelledby="rm-h">
      <div className="split-head">
        <h2 id="rm-h">Roadmap</h2>
        <p className="sub">Anti is in beta. Version 1 adds a phone app and sync.</p>
      </div>
      <div className="rm">
        <div className="rm-col">
          <h3><span className="tag now">Now</span>Beta</h3>
          <ul>{NOW.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
        <div className="rm-col">
          <h3><span className="tag">Next</span>Before 1.0</h3>
          <ul>{next.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
        <div className="rm-col rm-v1">
          <div>
            <h3><span className="tag v1">1.0</span>Mobile and sync</h3>
            <p>A mobile app with the same sidebar, and sync between it and your Mac: spaces, pinned tabs, favorites and open tabs.</p>
            <p className="fine">The phone is a sketch. The app isn't built yet.</p>
          </div>
          <Phone />
        </div>
      </div>
    </section>
  );
}

function CopyLine({ cmd }: { cmd: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [label, setLabel] = useState('Copy');
  const flash = (t: string, ms: number) => { setLabel(t); window.setTimeout(() => setLabel('Copy'), ms); };
  const pick = () => {
    const el = ref.current, sel = getSelection();
    if (el && sel) { const r = document.createRange(); r.selectNodeContents(el); sel.removeAllRanges(); sel.addRange(r); }
    flash('Press ⌘C', 1800);
  };
  const copy = () => { try { navigator.clipboard.writeText(cmd).then(() => flash('Copied', 1400), pick); } catch { pick(); } };
  return <div className="code"><span ref={ref}>{cmd}</span><button className="copy" type="button" onClick={copy}>{label}</button></div>;
}

function FromSource() {
  return (
    <div className="steps">
      <CopyLine cmd="npm install" />
      <CopyLine cmd="npm start" />
      <p className="fine">Run these in the project folder. The first launch walks you through importing from your current browser.</p>
    </div>
  );
}

export function GetAnti() {
  const rel = useRelease();
  if (rel) return (
    <section className="sect panel" id="get" aria-labelledby="get-h">
      <div className="get">
        <div>
          <h2 id="get-h">Download Anti</h2>
          <p className="sub">One disk image for Apple Silicon and Intel Macs.</p>
          <Download rel={rel} />
          <details className="src">
            <summary>Build it from source instead</summary>
            <FromSource />
          </details>
        </div>
        <Install rel={rel} />
      </div>
    </section>
  );
  return (
    <section className="sect panel" id="get" aria-labelledby="get-h">
      <div className="get">
        <div>
          <h2 id="get-h">Get the beta</h2>
          <p className="sub">There's no signed app yet, so the beta runs from source. You need {SITE.minMac} or later and Node.js.</p>
          <div className="cta left">
            {SITE.repo && <a className="btn dark" href={SITE.repo}>Source code</a>}
            <a className="btn light" href="./docs/#/install">Install guide</a>
          </div>
        </div>
        <FromSource />
      </div>
    </section>
  );
}

const QUESTIONS: [string, string][] = [
  ['Is this Arc?', "No. Anti is independent and open source. It works like Arc's sidebar and can import your Arc spaces, but The Browser Company has nothing to do with it."],
  ['Does it have AI features?', 'No.'],
  ['Does it sync?', 'Not yet. Sync arrives in 1.0, along with the mobile app.'],
  ['Can I use Chrome extensions?', 'Not yet.'],
  ['Windows or Linux?', 'No. Anti is Mac only.'],
  ['Where is my data?', "In Anti's folder in Application Support on your Mac. Passwords are in their own encrypted file."],
];

export function Faq() {
  return (
    <section className="sect" id="faq" aria-labelledby="faq-h">
      <div className="faq">
        <h2 id="faq-h">FAQ</h2>
        <div>{QUESTIONS.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div>
    </section>
  );
}

const footScene: SceneConfig = {
  seed: 53,
  flowers: 1.4,
  hill: (W, H) => { const wv = wave(30, 170, 9); return (x) => H * 0.2 + Math.pow(Math.abs(x / W - 0.5) * 2, 2) * H * 0.12 + wv(x); },
};

// written for this site: a loose, spoken-sounding thought that runs along the curve in the footer
const FLOW = "okay so here's the thing i keep coming back to… the good tools feel like somebody made them because they actually like you. no tricks, no little hooks tugging at your sleeve, nothing counting your minutes. it just does the job and gets out of the way so you can go outside, call your mom, finish the drawing, whatever. tech was supposed to be for people, right? not people for tech. like a library card, or a bike with the seat set just right, or a kitchen drawer that always has a pen in it. you open it, it remembers where you left off, it doesn't ask for anything back. and if it breaks you can look inside and fix it, or your friend can. small, kind, yours. that's the whole dream, honestly…";

export function Footer() {
  return (
    <Sky as="footer" scene={footScene} className="foot" over={<div className="legal">MIT license · {SITE.version} · {SITE.minMac} and later</div>}>
      <FlowText text={FLOW} editable={false} textColor="currentColor" strokeColor="transparent" textOpacity={0.45}
        className="foot-flow pointer-events-none absolute inset-0 min-h-0 gap-0 bg-transparent px-0 py-0" />
      <Logo className="foot-icon" />
      <div className="big">Anti</div>
      <nav aria-label="Footer">
        {[['features', 'Features'], ['shortcuts', 'Shortcuts'], ['privacy', 'Privacy'], ['roadmap', 'Roadmap'], ['get', 'Get the beta'], ['faq', 'FAQ']].map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}
        <a href="./docs/">Docs</a>
        {SITE.repo && <a href={SITE.repo}>Source</a>}
      </nav>
    </Sky>
  );
}
