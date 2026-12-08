// A drawn Anti window for the interactive demos: the sidebar (in a space's theme) and a page beside it.
// Sizes are in em and the window sets its font size from its own width, so it scales as one piece.
import type { CSSProperties, DragEvent, ReactNode } from 'react';
import { THEMES, byName, themeBg, themeVars, type Theme } from '../../lib/themes';
import wikipedia from '../../assets/fav/wikipedia.png';
import github from '../../assets/fav/github.png';
import mdn from '../../assets/fav/mdn.png';
import hn from '../../assets/fav/hn.png';
import figma from '../../assets/fav/figma.png';
import linear from '../../assets/fav/linear.png';
import rfc from '../../assets/fav/rfc.png';

export const FAV = { wikipedia, github, mdn, hn, figma, linear, rfc };

export interface MockTab { title: string; site: string; color: string; kind?: PageKind }
export interface MockSpace { id: string; name: string; line: string; theme: Theme; favs: string[]; tabs: MockTab[] }

const t = (title: string, site: string, color: string, kind: PageKind = 'article'): MockTab => ({ title, site, color, kind });

export const SPACES: MockSpace[] = [
  {
    id: 'personal', name: 'Personal', line: 'Weekends, hobbies and the long reads.', theme: byName('Midnight'),
    favs: [wikipedia, hn, github, rfc],
    tabs: [t('Sourdough, day two', 'breadnotes.blog', '#e0a458'), t('Half marathon plan', 'stride.run', '#4fb286', 'list'), t('Film photos from June', 'darkroom.pics', '#8e7dff', 'grid'), t('How hypertext works', 'wikipedia.org', '#9aa0a6', 'doc')],
  },
  {
    id: 'work', name: 'Work', line: 'Meetings and tickets, kept apart.', theme: byName('Sand'),
    favs: [linear, figma, github, mdn],
    tabs: [t('Launch checklist', 'tracker.team', '#5e6ad2', 'list'), t('Pricing page, draft 3', 'canvas.design', '#f24e1e', 'grid'), t('Standup notes', 'notes.team', '#b0703c', 'doc'), t('Fetch API reference', 'mdn', '#1b1b1b', 'doc')],
  },
  {
    id: 'trip', name: 'Kyoto', line: 'The whole trip, in one place.', theme: byName('Ocean'),
    favs: [wikipedia, rfc, hn, github],
    tabs: [t('Ryokan shortlist', 'slowstays.jp', '#2a9d8f', 'grid'), t('Rail pass, worth it?', 'railplanner.jp', '#e76f51'), t('Kyoto in November', 'seasons.travel', '#f4a261'), t('Packing list', 'notes.team', '#7dd3fc', 'list')],
  },
];

export const Fv = ({ tab }: { tab: MockTab }) => <i className="an-fv" style={{ background: tab.color }}>{tab.site[0].toUpperCase()}</i>;

export const SpaceGlyph = ({ id }: { id: string }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {id === 'work' ? <><rect x="3" y="6" width="14" height="10" rx="2.2" /><path d="M7.5 6V4.8c0-.7.5-1.2 1.2-1.2h2.6c.7 0 1.2.5 1.2 1.2V6" /></>
      : id === 'trip' ? <path d="M3 11.5l14-5-5 11-2-4.5-7-1.5z" />
      : <path d="M3.5 9.2L10 4l6.5 5.2V16a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z" />}
  </svg>
);

/** Every theme's background stacked; the current one fades in, so a switch crossfades instead of jumping. */
export function ThemeBg({ theme }: { theme: Theme }) {
  return <span className="an-bgs" aria-hidden="true">{THEMES.map((x) => <i key={x.name} style={{ background: themeBg(x), opacity: x.name === theme.name ? 1 : 0 }} />)}</span>;
}

interface SidebarProps {
  space: MockSpace;
  active?: number;
  onTab?: (i: number) => void;
  /** Lets tabs be dragged (the split view demo). */
  onDragTab?: (i: number | null) => void;
  spaces?: MockSpace[];
  onSpace?: (id: string) => void;
}

export function Sidebar({ space, active = 0, onTab, onDragTab, spaces, onSpace }: SidebarProps) {
  const live = !!onTab;
  const start = (i: number) => (e: DragEvent) => { e.dataTransfer.setData('text/plain', String(i)); e.dataTransfer.effectAllowed = 'copy'; onDragTab?.(i); };
  return (
    <div className="an-sb">
      <div className="an-sb-top"><span className="an-lights"><i /><i /><i /></span></div>
      <div className="an-url">{space.tabs[active]?.site}</div>
      <div className="an-favs">{space.favs.map((f, i) => <span key={i}><img src={f} alt="" /></span>)}</div>
      <div className="an-sname"><SpaceGlyph id={space.id} />{space.name}</div>
      <div className="an-tabs">
        {space.tabs.map((tab, i) => live ? (
          <button key={tab.title} type="button" className={`an-row${i === active ? ' on' : ''}`} aria-pressed={i === active} onClick={() => onTab?.(i)}
            draggable={!!onDragTab} onDragStart={onDragTab ? start(i) : undefined} onDragEnd={onDragTab ? () => onDragTab(null) : undefined}>
            <Fv tab={tab} /><span>{tab.title}</span>
          </button>
        ) : (
          <div key={tab.title} className={`an-row${i === active ? ' on' : ''}`}><Fv tab={tab} /><span>{tab.title}</span></div>
        ))}
      </div>
      <div className="an-sb-foot">
        {(spaces ?? SPACES).map((s) => onSpace ? (
          <button key={s.id} type="button" className={s.id === space.id ? 'on' : ''} aria-label={`${s.name} space`} aria-pressed={s.id === space.id} onClick={() => onSpace(s.id)}><SpaceGlyph id={s.id} /></button>
        ) : <span key={s.id} className={s.id === space.id ? 'on' : ''}><SpaceGlyph id={s.id} /></span>)}
      </div>
    </div>
  );
}

export type PageKind = 'article' | 'doc' | 'list' | 'grid';

/** A made-up web page: enough shape to read as a site, no real content. */
export function Page({ tab }: { tab: MockTab }) {
  const kind = tab.kind ?? 'article';
  return (
    <div className="an-page" data-kind={kind} style={{ '--tint': tab.color } as CSSProperties}>
      <div className="an-page-bar"><b>{tab.site}</b><span><i /><i /><i /></span></div>
      <div className="an-page-body">
        {kind === 'grid' ? (
          <><h4>{tab.title}</h4><div className="an-grid">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} />)}</div></>
        ) : kind === 'list' ? (
          <><h4>{tab.title}</h4><ul className="an-list">{[0, 1, 2, 3, 4].map((i) => <li key={i} className={i < 2 ? 'done' : ''}><i /><span style={{ width: `${70 - i * 9}%` }} /></li>)}</ul></>
        ) : kind === 'doc' ? (
          <><h4>{tab.title}</h4><p className="an-lines">{[96, 88, 92, 60, 0, 94, 82, 90, 45].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}</p></>
        ) : (
          <><div className="an-pic" /><h4>{tab.title}</h4><p className="an-lines">{[94, 90, 70].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}</p></>
        )}
      </div>
    </div>
  );
}

/** The window: sidebar on the left in the space's theme, the page area on the right. */
export function Win({ theme, sidebar, children, className = '', label }: { theme: Theme; sidebar: ReactNode; children: ReactNode; className?: string; label?: string }) {
  return (
    <div className="an-scale">
      <div className={`an-win ${className}`} style={themeVars(theme)} role={label ? 'img' : undefined} aria-label={label}>
        <ThemeBg theme={theme} />
        {sidebar}
        <div className="an-pg">{children}</div>
      </div>
    </div>
  );
}
