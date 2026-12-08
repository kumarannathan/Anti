import { useEffect, useState } from 'react';
import { Footer } from '../components/Footer';
import { Logo } from '../components/Icons';
import { Arrow } from '../components/home/Bits';
import { captureAttribution } from '../lib/attribution';
import { isDark, setTheme, useTheme } from '../lib/theme';
import { INFO_BY_KIND, type InfoCategory } from './content';

const site = `${import.meta.env.BASE_URL}../`;

function ThemeToggle() {
  useTheme();
  return (
    <button type="button" className="an-round" aria-label="Switch light or dark" onClick={() => setTheme(isDark() ? 'light' : 'dark')}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M10 3.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" /></svg>
    </button>
  );
}

function useSlug(validSlugs: string[], fallback: string) {
  const read = () => {
    const raw = location.hash.replace(/^#\/?/, '').split('/')[0];
    return validSlugs.includes(raw) ? raw : fallback;
  };
  const [slug, setSlug] = useState(read);
  useEffect(() => {
    const onHash = () => {
      setSlug(read());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return slug;
}

export function InfoApp({ kind }: { kind: InfoCategory }) {
  const group = INFO_BY_KIND[kind];
  const [open, setOpen] = useState(false);
  const slug = useSlug(
    group.pages.map((p) => p.slug),
    group.pages[0].slug,
  );
  const page = group.pages.find((p) => p.slug === slug) ?? group.pages[0];

  useEffect(() => {
    captureAttribution();
  }, []);

  useEffect(() => {
    document.title = `${page.title} · Anti`;
  }, [page.title]);

  return (
    <div className="info-shell">
      <header className="an-nav">
        <a className="an-logo" href={site}><Logo />Anti</a>
        <nav className="an-links" aria-label="Primary">
          <a href={site}>Home</a>
          <a href={`${site}docs/`}>Docs</a>
          <a href={`${site}community/`}>Community</a>
          <a href={`${site}waitlist/`}>Waitlist</a>
        </nav>
        <div className="an-nav-end">
          <ThemeToggle />
          <a className="an-btn light sm" href={`${site}waitlist/`}>Join the waitlist</a>
          <button type="button" className="an-round an-menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d={open ? 'M5.5 5.5l9 9M14.5 5.5l-9 9' : 'M4 7h12M4 13h12'} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
          </button>
        </div>
        <nav className="an-sheet" aria-label="Primary" hidden={!open}>
          <a href={site} onClick={() => setOpen(false)}>Home</a>
          <a href={`${site}docs/`} onClick={() => setOpen(false)}>Docs</a>
          <a href={`${site}community/`} onClick={() => setOpen(false)}>Community</a>
          <a href={`${site}waitlist/`} onClick={() => setOpen(false)}>Join the waitlist</a>
        </nav>
      </header>

      <main className="info-wrap">
        <div className="info-grid">
          <aside className="info-side" aria-label={group.title}>
            <span className="info-side-title">{group.title}</span>
            {group.pages.map((p) => (
              <a key={p.slug} href={`#/${p.slug}`} aria-current={p.slug === page.slug ? 'page' : undefined}>
                {p.navLabel}
              </a>
            ))}
          </aside>

          <article className="info-article" key={page.slug}>
            <div>
              <p className="info-eyebrow">{page.eyebrow}</p>
              <h1>{page.title}</h1>
            </div>
            <p className="info-lede">{page.lede}</p>

            {page.comparison && (
              <div className="info-table-wrap">
                <table className="info-table">
                  <thead>
                    <tr>
                      <th>Feature</th>
                      <th>Anti</th>
                      <th>{page.comparison.rival}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {page.comparison.rows.map(([topic, anti, other]) => (
                      <tr key={topic}>
                        <td>{topic}</td>
                        <td>{anti}</td>
                        <td>{other}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {page.sections.map((sec) => (
              <section key={sec.heading} className="info-sec">
                <h2>{sec.heading}</h2>
                {sec.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
                {sec.bullets && (
                  <ul>
                    {sec.bullets.map((b) => <li key={b}>{b}</li>)}
                  </ul>
                )}
              </section>
            ))}

            {page.cta && (
              <div className="info-cta">
                <div>
                  <b>Try Anti for Mac</b>
                  <span>Join the beta waitlist in under a minute.</span>
                </div>
                <a className="an-btn dark sm" href={`${site}waitlist/`}>Join the waitlist<Arrow /></a>
              </div>
            )}
          </article>
        </div>
      </main>

      <Footer base={site} />
    </div>
  );
}
