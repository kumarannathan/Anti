import { Suspense, lazy, useMemo, useState } from 'react';
import { useCommunity } from './store';
import { KINDS, type Kind, type Post, type Release, type Status } from './types';
import { Avatar, Empty, KindChip, Loading, StatusPill, TeamBadge, VoteButton, ago, fullDate } from './ui';

const FolderFloat = lazy(() => import('../components/FolderFloat'));

type Sort = 'popular' | 'newest' | 'updated';
const SORTS: [Sort, string][] = [['popular', 'Popular'], ['newest', 'Newest'], ['updated', 'Recently updated']];
const KIND_FILTER: Record<Kind, string> = { idea: 'Ideas', bug: 'Something broken', improvement: 'Improvements', other: 'Feedback' };

export const visible = (posts: Post[] | null) => (posts ?? []).filter((p) => !p.mergedInto);

export function PostRow({ p }: { p: Post }) {
  const team = p.authorUid === 'team';
  return (
    <a className={`cm-row${p.pinned ? ' pinned' : ''}`} href={`#/p/${p.id}`}>
      <div className="cm-row-main">
        <div className="cm-meta">
          {p.pinned && <span className="cm-pin"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 2l4.5 4.5-1.6.6-2.3 2.3.3 3-1.2 1.2-2.6-2.6L3.5 14 2 14l0-1.5 3.1-3.1L2.5 6.8l1.2-1.2 3 .3 2.3-2.3z" fill="currentColor" /></svg>Pinned</span>}
          <KindChip k={p.kind} />
          {p.status !== 'new' && <StatusPill s={p.status} />}
          <span className="cm-dim">{ago(p.createdAt)}</span>
        </div>
        <h3>{p.title}</h3>
        {p.body && <p className="cm-clamp">{p.body}</p>}
        <div className="cm-by">
          <Avatar name={p.authorName} i={p.authorAvatar} team={team} size={22} />
          <span>{team ? <>Posted by the <TeamBadge /></> : <>by {p.authorName}</>}</span>
          <span className="cm-dot">·</span>
          <span>{p.comments} {p.comments === 1 ? 'comment' : 'comments'}</span>
          {p.activityAt - p.createdAt > 60_000 && <><span className="cm-dot">·</span><span className="cm-dim">active {ago(p.activityAt)}</span></>}
        </div>
      </div>
      <VoteButton post={p} />
    </a>
  );
}

export function Feed({ onShare }: { onShare: () => void }) {
  const { posts } = useCommunity();
  const [sort, setSort] = useState<Sort>('popular');
  const [kind, setKind] = useState<Kind | 'all'>('all');
  const [q, setQ] = useState('');
  const all = visible(posts);

  const stats = useMemo(() => ({
    ideas: all.filter((p) => p.status !== 'shipped' && p.status !== 'declined').length,
    building: all.filter((p) => p.status === 'working' || p.status === 'ready').length,
    shipped: all.filter((p) => p.status === 'shipped').length,
  }), [all]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const by: Record<Sort, (a: Post, z: Post) => number> = {
      popular: (a, z) => z.votes + z.comments * 2 - (a.votes + a.comments * 2) || z.activityAt - a.activityAt,
      newest: (a, z) => z.createdAt - a.createdAt,
      updated: (a, z) => z.activityAt - a.activityAt,
    };
    return all
      .filter((p) => kind === 'all' || p.kind === kind)
      .filter((p) => !needle || `${p.title} ${p.body} ${p.authorName}`.toLowerCase().includes(needle))
      .sort((a, z) => (Number(z.pinned) - Number(a.pinned)) || by[sort](a, z));
  }, [all, sort, kind, q]);

  return (
    <>
      <section className="cm-hero">
        <p className="an-eyebrow">Join the conversation</p>
        <h1>Help make Anti <em>better.</em></h1>
        <p className="cm-lede">Have an idea? Found something broken? Want to see what's coming next? This is the place to share it.</p>
        <button type="button" className="an-btn dark" onClick={onShare}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4.5v11M4.5 10h11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>Share an idea
        </button>
        <dl className="cm-stats">
          <div><dt>Ideas</dt><dd>{posts ? stats.ideas : '–'}</dd></div>
          <div><dt>Building</dt><dd>{posts ? stats.building : '–'}</dd></div>
          <div><dt>Shipped</dt><dd>{posts ? stats.shipped : '–'}</dd></div>
        </dl>
      </section>

      <section className="cm-feed" aria-labelledby="feed-h">
        <div className="cm-feedhead">
          <h2 id="feed-h">What's happening</h2>
          <div className="an-seg tiny" role="group" aria-label="Sort">
            {SORTS.map(([v, l]) => <button key={v} type="button" aria-pressed={sort === v} onClick={() => setSort(v)}>{l}</button>)}
          </div>
        </div>
        <div className="cm-tools">
          <div className="cm-filters" role="group" aria-label="Show">
            <button type="button" aria-pressed={kind === 'all'} onClick={() => setKind('all')}>Everything</button>
            {KINDS.map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{KIND_FILTER[k]}</button>)}
          </div>
          <label className="cm-search">
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M13 13l3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search posts" />
          </label>
        </div>
        {!posts ? <Loading /> : list.length === 0 ? (
          <Empty>{q || kind !== 'all' ? <>Nothing matches that yet. <button type="button" className="cm-link" onClick={onShare}>Share it?</button></> : <>It's quiet in here. <button type="button" className="cm-link" onClick={onShare}>Be the first to share something.</button></>}</Empty>
        ) : (
          <div className="cm-list">{list.map((p) => <PostRow key={p.id} p={p} />)}</div>
        )}
      </section>
    </>
  );
}

interface ComingGroup {
  key: 'list' | 'building' | 'released';
  title: string;
  pillStatus: Status;
  note: string;
  statuses: Status[];
}

const COMING_GROUPS: ComingGroup[] = [
  { key: 'list', title: 'On Our List', pillStatus: 'planned', note: 'Ideas and fixes we are weighing up or scheduling next.', statuses: ['looking', 'planned'] },
  { key: 'building', title: 'Building', pillStatus: 'working', note: 'Actively in progress or getting ready for the next release.', statuses: ['working', 'ready'] },
  { key: 'released', title: 'Released', pillStatus: 'shipped', note: 'Already shipped and available in Anti.', statuses: ['shipped'] },
];

export function Coming() {
  const { posts } = useCommunity();
  const all = visible(posts);
  return (
    <>
      <section className="cm-hero small">
        <h1>What's <em>coming.</em></h1>
        <p className="cm-lede">Everything on our list, what we're actively building, and what's already released. Vote on what matters to you.</p>
      </section>
      {!posts ? <Loading /> : (
        <div className="cm-lanes">
          {COMING_GROUPS.map((g) => {
            const items = all
              .filter((p) => g.statuses.includes(p.status))
              .sort((a, z) => (g.key === 'released'
                ? (z.statusAt ?? z.createdAt) - (a.statusAt ?? a.createdAt)
                : z.votes - a.votes));
            return (
              <section key={g.key} className="cm-lane" aria-label={g.title}>
                <h2>
                  <span className={`cm-status s-${g.pillStatus}`}><i />{g.title}</span>
                  <span className="cm-count">{items.length}</span>
                </h2>
                <p className="cm-dim">{g.note}</p>
                {items.length === 0 ? <p className="cm-lane-empty">Nothing here right now.</p> : items.map((p) => (
                  <a key={p.id} className="cm-card" href={`#/p/${p.id}`}>
                    <span className="cm-meta">
                      <KindChip k={p.kind} />
                      {p.status === 'ready' && <StatusPill s="ready" />}
                      {p.status === 'looking' && <StatusPill s="looking" />}
                    </span>
                    <b>{p.title}</b>
                    <span className="cm-card-foot"><span>▲ {p.votes}</span><span>{p.comments} comments</span>{p.statusAt && <span className="cm-dim">{ago(p.statusAt)}</span>}</span>
                  </a>
                ))}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

const FOLDER_PALETTES = [
  { back: '#1d4e73', front: '#2c71a3', label: '#f8fafc' },
  { back: '#36521f', front: '#557d32', label: '#f8fafc' },
  { back: '#5f3f85', front: '#8458b3', label: '#f8fafc' },
  { back: '#9f4634', front: '#cb6049', label: '#f8fafc' },
];

function ReleaseRow({ r, linked, index }: { r: Release; linked: Post[]; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);
  const pal = FOLDER_PALETTES[index % FOLDER_PALETTES.length];
  const pills = (r.highlights && r.highlights.length ? r.highlights : r.added).slice(0, 6);
  const label = r.stage || `v${r.version}`;
  const hasDetails = Boolean((r.story && r.story.length) || r.added.length || r.improved.length || r.fixed.length || linked.length);

  return (
    <article className={`cm-release-row${folderOpen ? ' folder-open' : ''}`}>
      <div className="cm-release-head">
        <div className="cm-release-folder">
          <Suspense fallback={<div className="cm-folder-placeholder" aria-hidden="true" />}>
            <FolderFloat
              items={pills}
              label={label}
              sublabel={`${r.version} · ${pills.length} ${pills.length === 1 ? 'feature' : 'features'}`}
              trigger="click"
              closeOnSelect={false}
              physics
              drift={0.5}
              folderColor={pal.back}
              frontColor={pal.front}
              paperColor="var(--an-card)"
              itemColor="var(--float)"
              itemTextColor="var(--ink)"
              labelColor={pal.label}
              width={200}
              height={146}
              radius={14}
              spread={160}
              lift={26}
              tilt={8}
              flapAngle={34}
              restAngle={16}
              openDuration={520}
              stagger={45}
              bounce={0.3}
              onOpenChange={setFolderOpen}
            />
          </Suspense>
        </div>

        <div className="cm-release-info">
          <div className="cm-release-meta">
            <span className="cm-ver">{r.stage ? `${r.stage} · ${r.version}` : r.version}</span>
            <time dateTime={r.date}>{fullDate(Date.parse(`${r.date}T12:00:00`))}</time>
          </div>
          <h2>{r.title}</h2>
          {r.body && <p className="cm-release-summary">{r.body}</p>}
          {hasDetails && (
            <button
              type="button"
              className="cm-readmore"
              aria-expanded={expanded}
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? 'Show less' : 'Read more'}
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M5.5 7.75L10 12.25l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {hasDetails && (
        <div className={`cm-release-blog${expanded ? ' open' : ''}`} aria-hidden={!expanded}>
          <div className="cm-release-blog-inner">
            <div className="cm-release-blog-body">
              {r.story && r.story.length > 0 && (
                <div className="cm-blog-prose">
                  {r.story.map((para, i) => <p key={i}>{para}</p>)}
                </div>
              )}
              {([['New', r.added], ['Better', r.improved], ['Fixed', r.fixed]] as [string, string[]][])
                .filter(([, l]) => l.length)
                .map(([h, l]) => (
                  <div key={h} className="cm-rlist">
                    <h3>{h}</h3>
                    <ul>{l.map((x) => <li key={x}>{x}</li>)}</ul>
                  </div>
                ))}
              {linked.length > 0 && (
                <div className="cm-from">
                  <h3>From the community</h3>
                  {linked.map((p) => (
                    <a key={p.id} href={`#/p/${p.id}`}>
                      <span>▲ {p.votes}</span>
                      {p.title}
                      <small>suggested by {p.authorName}</small>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

export function WhatsNew() {
  const { releases, posts } = useCommunity();
  const byId = new Map((posts ?? []).map((p) => [p.id, p]));
  return (
    <>
      <section className="cm-hero small">
        <h1>What's <em>new.</em></h1>
        <p className="cm-lede">Click a release folder to inspect its headline features, or read the full story behind each milestone.</p>
      </section>
      {!releases ? <Loading /> : releases.length === 0 ? <Empty>No releases posted yet.</Empty> : (
        <div className="cm-releases">
          {releases.map((r, i) => {
            const linked = r.postIds.map((id) => byId.get(id)).filter(Boolean) as Post[];
            return <ReleaseRow key={r.id} r={r} linked={linked} index={i} />;
          })}
        </div>
      )}
    </>
  );
}

