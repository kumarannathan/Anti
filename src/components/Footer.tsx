import { Arrow } from './home/Bits';
import { Logo } from './Icons';
import { setLang, useLang, type Lang } from '../lib/i18n';
import { setTheme, useTheme, type ThemePref } from '../lib/theme';
import { SITE } from '../site';

interface FooterCopy {
  tagline: string;
  waitlist: string;
  community: string;
  fine: string;
  top: string;
  themeLabel: string;
  themes: Record<ThemePref, string>;
  cols: [string, [string, string][]][];
}

const COPY: Record<Lang, FooterCopy> = {
  en: {
    tagline: 'An independent, open-source browser for Mac. Questions, bugs or ideas? Share them with the community.',
    waitlist: 'Join waitlist',
    community: 'Community',
    fine: `© ${new Date().getFullYear()} Anti · MIT license · No tracking cookies.`,
    top: 'Back to top',
    themeLabel: 'Appearance',
    themes: { system: 'Auto', light: 'Light', dark: 'Dark' },
    cols: [
      ['Anti', [
        ['Spaces', '#spaces'],
        ['Features', '#features'],
        ['Join waitlist', './waitlist/'],
        ['Changelog', './community/#/new'],
        ['Documentation', './docs/'],
        ['FAQ', '#faq'],
      ]],
      ['Community', [
        ['Ideas & feedback', './community/'],
        ["What's coming", './community/#/coming'],
        ['Beta versions', './community/#/new'],
      ]],
      ['Compare', [
        ['Anti vs Chrome', './compare/#/chrome'],
        ['Brave', './compare/#/brave'],
        ['Edge', './compare/#/edge'],
        ['Arc', './compare/#/arc'],
        ['Safari', './compare/#/safari'],
        ['Dia', './compare/#/dia'],
        ['Zen', './compare/#/zen'],
        ['Vivaldi', './compare/#/vivaldi'],
      ]],
      ['Guides', [
        ['Private browser', './guides/#/private-browser'],
        ['Browser with spaces', './guides/#/browser-with-spaces'],
        ['Chrome alternative', './guides/#/chrome-alternative'],
        ['Arc alternative', './guides/#/arc-alternative'],
      ]],
      ['Legal', [
        ['Privacy policy', './legal/#/privacy'],
        ['Terms of use', './legal/#/terms'],
        ['Legal notice', './legal/#/notice'],
        ['Report a security issue', './legal/#/security'],
      ]],
    ],
  },
  it: {
    tagline: 'Un browser indipendente e open-source per Mac. Domande, bug o idee? Condividili con la community.',
    waitlist: 'Lista d’attesa',
    community: 'Community',
    fine: `© ${new Date().getFullYear()} Anti · Licenza MIT · Nessun cookie di tracciamento.`,
    top: 'Torna su',
    themeLabel: 'Aspetto',
    themes: { system: 'Auto', light: 'Chiaro', dark: 'Scuro' },
    cols: [
      ['Anti', [
        ['Spazi', '#spaces'],
        ['Funzioni', '#features'],
        ['Lista d’attesa', './waitlist/'],
        ['Novità', './community/#/new'],
        ['Documentazione', './docs/'],
        ['FAQ', '#faq'],
      ]],
      ['Community', [
        ['Idee e feedback', './community/'],
        ['In arrivo', './community/#/coming'],
        ['Versioni beta', './community/#/new'],
      ]],
      ['Confronta', [
        ['Anti vs Chrome', './compare/#/chrome'],
        ['Brave', './compare/#/brave'],
        ['Edge', './compare/#/edge'],
        ['Arc', './compare/#/arc'],
        ['Safari', './compare/#/safari'],
        ['Dia', './compare/#/dia'],
        ['Zen', './compare/#/zen'],
        ['Vivaldi', './compare/#/vivaldi'],
      ]],
      ['Guide', [
        ['Browser privato', './guides/#/private-browser'],
        ['Browser con spazi', './guides/#/browser-with-spaces'],
        ['Alternativa a Chrome', './guides/#/chrome-alternative'],
        ['Alternativa ad Arc', './guides/#/arc-alternative'],
      ]],
      ['Note legali', [
        ['Privacy policy', './legal/#/privacy'],
        ['Termini d’uso', './legal/#/terms'],
        ['Note legali', './legal/#/notice'],
        ['Segnala un problema di sicurezza', './legal/#/security'],
      ]],
    ],
  },
};

function ThemePicker({ label, labels }: { label: string; labels: Record<ThemePref, string> }) {
  const cur = useTheme();
  return (
    <div className="an-seg tiny" role="radiogroup" aria-label={label}>
      {(['system', 'light', 'dark'] as ThemePref[]).map((v) => (
        <button key={v} type="button" role="radio" aria-checked={cur === v} onClick={() => setTheme(v)}>
          {labels[v]}
        </button>
      ))}
    </div>
  );
}

function LangPicker() {
  const cur = useLang();
  return (
    <div className="an-seg tiny" role="radiogroup" aria-label="Language">
      {([['en', 'EN'], ['it', 'IT']] as [Lang, string][]).map(([v, l]) => (
        <button key={v} type="button" role="radio" aria-checked={cur === v} onClick={() => setLang(v)}>
          {l}
        </button>
      ))}
    </div>
  );
}

/** Shared static footer with brand/CTA block, 5 navigation columns, and utility bar. */
export function Footer({ base = '', inCommunity = false }: { base?: string; inCommunity?: boolean }) {
  const lang = useLang();
  const c = COPY[lang];

  const resolve = (href: string) => {
    if (!base) return href;
    if (inCommunity && href.startsWith('./community/')) {
      const hashIdx = href.indexOf('#');
      return hashIdx >= 0 ? href.slice(hashIdx) : '#/';
    }
    if (href.startsWith('#')) return `${base}${href}`;
    if (href.startsWith('./')) return `${base}${href.slice(2)}`;
    return href;
  };

  return (
    <footer className="an-foot">
      <div className="an-foot-inner">
        <div className="an-foot-brandblock">
          <a className="an-logo" href={base || '#top'}>
            <Logo />
            Anti
          </a>
          <p className="an-foot-desc">{c.tagline}</p>
          <div className="an-foot-cta">
            <a className="an-foot-btn primary" href={resolve('./waitlist/')}>{c.waitlist}</a>
            <a className="an-foot-btn" href={resolve('./community/')}>{c.community}</a>
            {SITE.repo && <a className="an-foot-btn" href={SITE.repo}>GitHub</a>}
          </div>
        </div>

        <div className="an-cols">
          {c.cols.map(([h, links]) => (
            <nav key={h} aria-label={h}>
              <h3>{h}</h3>
              {links.map(([t, href]) => (
                <a key={t} href={resolve(href)}>{t}</a>
              ))}
            </nav>
          ))}
        </div>

        <div className="an-bottom">
          <span className="an-foot-brand">
            <Logo />
            <span>{c.fine}</span>
          </span>
          <div className="an-foot-controls">
            <ThemePicker label={c.themeLabel} labels={c.themes} />
            <LangPicker />
            <a
              href={base ? '#/' : '#top'}
              className="an-top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              {c.top}
              <Arrow />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
