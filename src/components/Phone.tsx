// A sketch of Anti on a phone. Not a screenshot: the app isn't out yet, and the captions say so.
// Pass `src` to show a real screenshot in the frame instead.
import wikipedia from '../assets/fav/wikipedia.png';
import github from '../assets/fav/github.png';
import mdn from '../assets/fav/mdn.png';
import hn from '../assets/fav/hn.png';
import figma from '../assets/fav/figma.png';
import linear from '../assets/fav/linear.png';
import rfc from '../assets/fav/rfc.png';

const Ico = ({ src }: { src: string }) => <img src={src} alt="" width={18} height={18} />;

const VARIANTS = {
  personal: {
    name: 'Personal', favs: [wikipedia, github, mdn, hn, figma, linear, rfc, wikipedia],
    groups: [['Reading', [[wikipedia, 'Web browser'], [wikipedia, 'Typography'], [wikipedia, 'Hypertext']]], ['Today', [[rfc, 'RFC 9110: HTTP Semantics'], [wikipedia, 'Chromium (web browser)']]]] as [string, [string, string][]][],
  },
  work: {
    name: 'Work', favs: [linear, figma, github, mdn, rfc, hn, wikipedia, linear],
    groups: [['Launch', [[linear, 'Launch checklist'], [figma, 'Pricing page, draft 3']]], ['Today', [[mdn, 'Fetch API reference'], [github, 'Pull requests'], [hn, 'Show HN']]]] as [string, [string, string][]][],
  },
};

export function Phone({ variant = 'personal', src, className = '' }: { variant?: keyof typeof VARIANTS; src?: string; className?: string }) {
  const v = VARIANTS[variant];
  if (src) return <div className={`phone ${className}`}><img className="ph-img" src={src} alt={`Anti on iPhone: the ${v.name} space`} loading="lazy" decoding="async" /></div>;
  let first = true;
  return (
    <div className={`phone ${variant} ${className}`} role="img" aria-label={`Sketch of the Anti phone app: the ${v.name} space with favorites and tabs, synced from a Mac`}>
      <div className="ph-screen">
        <div className="ph-status"><b>9:41</b><span className="ph-island" /><span className="ph-batt" /></div>
        <div className="ph-head"><span>{v.name}</span><span className="ph-dots"><i className={variant === 'personal' ? 'on' : ''} /><i className={variant === 'work' ? 'on' : ''} /></span></div>
        <div className="ph-favs">{v.favs.map((f, i) => <span key={i}><Ico src={f} /></span>)}</div>
        {v.groups.map(([label, rows]) => (
          <div key={label}>
            <div className="ph-label">{label}</div>
            {rows.map(([f, t]) => { const on = first; first = false; return <div key={t} className={`ph-row${on ? ' on' : ''}`}><Ico src={f} /><span>{t}</span></div>; })}
          </div>
        ))}
        <div className="ph-sync"><i />Synced with your Mac</div>
        <div className="ph-bar">Search or enter URL</div>
      </div>
    </div>
  );
}
