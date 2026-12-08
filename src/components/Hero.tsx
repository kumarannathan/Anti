import { ICON_URL, Logo } from './Icons';
import { shotUrl } from './Shot';
import { MacbookScroll } from './ui/macbook-scroll';
import { SITE } from '../site';
import { Download } from './Download';
import { useRelease } from '../lib/release';
import { CloudShader } from './ui/cloud-shader';
import { useThemeChange } from '../lib/hooks';
import { useState } from 'react';

const LINKS = [['features', 'Features'], ['roadmap', 'Roadmap'], ['privacy', 'Privacy'], ['faq', 'FAQ']];

/** The sky colors from the site's tokens (they change with light and dark mode). */
function useSkyColors() {
  const read = () => {
    const cs = getComputedStyle(document.documentElement), v = (k: string) => cs.getPropertyValue(k).trim();
    return { top: v('--sky-1') || '#77b1da', bottom: v('--sky-2') || '#a8cce3', cloud: v('--cloud') || '#ffffff' };
  };
  const [c, set] = useState(read);
  useThemeChange(() => set(read()));
  return c;
}

export function Hero() {
  const rel = useRelease();
  const sky = useSkyColors();
  return (
    <section className="hero sky" id="top" style={{ overflow: 'clip' }}>
      {/* Sticky cloud layer: one screen tall, pinned behind the MacBook scroll */}
      <div className="absolute inset-0 -z-10">
        <CloudShader className="sticky top-0 h-svh min-h-0" skyTopColor={sky.top} skyBottomColor={sky.bottom} cloudColor={sky.cloud} />
      </div>

      <header className="nav">
        <a className="logo" href="#top" aria-label="Anti, back to top"><Logo />Anti</a>
        <nav className="pill" aria-label="Sections">
          {LINKS.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}
          <a href="./docs/">Docs</a>
        </nav>
        <a className="btn light" href="#get">{rel ? 'Download' : 'Get the beta'}</a>
      </header>
      <div className="hero-copy">
        <span className="badge">{SITE.version}{rel ? ` ${rel.version}` : ''} <i /> {SITE.minMac} and later</span>
        <h1>A calm little browser for the Mac</h1>
        <p className="lede">Tabs live in a sidebar, each part of your day gets its own space, and two pages fit side by side. Open source.</p>
        {rel ? (
          <div className="cta hero-dl">
            <Download rel={rel} />
            <a className="btn light" href="./docs/">Read the docs</a>
          </div>
        ) : (
          <div className="cta">
            <a className="btn dark" href="#get">Get the beta</a>
            <a className="btn light" href="./docs/">Read the docs</a>
          </div>
        )}
      </div>
      <div className="hero-mac">
        <MacbookScroll
          src={shotUrl('main', 2000)}
          alt="Anti with a dark sidebar: favorites, a Reading folder of Wikipedia tabs and a Today list, next to a Wikipedia article"
          title={<span className="sr-only">Anti, open on a MacBook</span>}
          logo={<img src={ICON_URL} alt="" className="h-4 w-4 rounded-[22%]" />}
          badge={<img src={ICON_URL} alt="" className="h-10 w-10 -rotate-12 transform rounded-[22%]" />}
          showGradient={false}
        />
      </div>
    </section>
  );
}
