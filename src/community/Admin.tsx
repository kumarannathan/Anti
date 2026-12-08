// The team's board. Only team members get anything from the database here (firestore.rules); everyone else sees a
// short note. Moving a card changes the post's public status, posts the matching update and notifies its followers.
import { useEffect, useMemo, useState, type DragEvent } from 'react';
import { useAction, useCommunity } from './store';
import { dateOf } from './seed';
import { KINDS, KIND_LABEL, STAGES, STAGE_LABEL, STAGE_STATUS, STATUS_LABEL, STATUS_LINE, STATUS_STAGE, type AdminDoc, type Kind, type Note, type Post, type Release, type Stage, type TeamMember } from './types';
import { Avatar, Empty, KindChip, Loading, Modal, StatusPill, ago } from './ui';
import { visible } from './Pages';

function Stats({ posts }: { posts: Post[] }) {
  const month = Date.now() - 30 * 864e5;
  const top = [...posts].filter((p) => p.status !== 'shipped' && p.status !== 'declined').sort((a, z) => z.votes - a.votes).slice(0, 5);
  const nums: [string, number][] = [
    ['Open', posts.filter((p) => !['shipped', 'declined'].includes(p.status)).length],
    ['New this month', posts.filter((p) => p.createdAt > month).length],
    ['Votes', posts.reduce((n, p) => n + p.votes, 0)],
    ['Comments', posts.reduce((n, p) => n + p.comments, 0)],
    ['Shipped this month', posts.filter((p) => p.status === 'shipped' && (p.statusAt ?? 0) > month).length],
  ];
  return (
    <div className="cm-adstats">
      <dl>{nums.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="cm-top">
        <h3>Most wanted</h3>
        <ol>{top.map((p) => <li key={p.id}><a href={`#/admin/${p.id}`}>{p.title}</a><span>▲ {p.votes} · {p.comments} comments</span></li>)}</ol>
      </div>
    </div>
  );
}

function Drawer({ post, admin, team, posts, releases, onClose }: { post: Post; admin: AdminDoc | undefined; team: TeamMember[]; posts: Post[]; releases: Release[]; onClose: () => void }) {
  const { backend } = useCommunity();
  const [notes, setNotes] = useState<Note[]>([]);
  const [note, setNote] = useState('');
  const [update, setUpdate] = useState('');
  const [title, setTitle] = useState(post.title);
  const [body, setBody] = useState(post.body);
  const [kind, setKind] = useState<Kind>(post.kind);
  const stage = admin?.stage ?? STATUS_STAGE[post.status];
  const { busy, error, run } = useAction();
  useEffect(() => backend.watchNotes(post.id, setNotes), [backend, post.id]);
  const dirty = title !== post.title || body !== post.body || kind !== post.kind;

  return (
    <Modal title={post.title} onClose={onClose} wide>
      <div className="cm-drawer">
        <div className="cm-meta"><KindChip k={post.kind} /><StatusPill s={post.status} /><span className="cm-dim">by {post.authorName} · {ago(post.createdAt)} · ▲ {post.votes} · {post.comments} comments</span></div>
        <label className="cm-field"><span>Title</span><input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} /></label>
        <label className="cm-field"><span>Description</span><textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} /></label>
        <div className="cm-row2">
          <label className="cm-field"><span>Type</span><select value={kind} onChange={(e) => setKind(e.target.value as Kind)}>{KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}</select></label>
          {dirty && <button type="button" className="an-btn dark sm" disabled={busy} onClick={() => run(() => backend.patchPost(post.id, { title: title.trim(), body: body.trim(), kind }))}>Save changes</button>}
        </div>

        <div className="cm-grid2">
          <label className="cm-field"><span>Column</span>
            <select value={stage} onChange={(e) => run(() => backend.move(post, e.target.value as Stage))}>
              {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]} (shows “{STATUS_LABEL[STAGE_STATUS[s]]}”)</option>)}
            </select>
          </label>
          <label className="cm-field"><span>Assigned to</span>
            <select value={admin?.assignee ?? ''} onChange={(e) => run(() => backend.assign(post.id, e.target.value || null))}>
              <option value="">Nobody</option>
              {team.map((t) => <option key={t.uid} value={t.name}>{t.name}</option>)}
            </select>
          </label>
          <label className="cm-field"><span>Merge into</span>
            <select value={post.mergedInto ?? ''} onChange={(e) => run(async () => {
              const into = e.target.value || null;
              await backend.patchPost(post.id, { mergedInto: into });
              const t = posts.find((p) => p.id === into);
              if (t) await backend.postUpdate(post, `We've merged this into “${t.title}”, where the same idea is being discussed.`);
            })}>
              <option value="">Not merged</option>
              {posts.filter((p) => p.id !== post.id && !p.mergedInto).map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </label>
          <label className="cm-field"><span>Shipped in</span>
            <select value={post.releaseId ?? ''} onChange={(e) => run(async () => {
              const rid = e.target.value || null;
              await backend.patchPost(post.id, { releaseId: rid });
              const r = releases.find((x) => x.id === rid);
              if (r && !r.postIds.includes(post.id)) await backend.saveRelease({ ...r, postIds: [...r.postIds, post.id] });
            })}>
              <option value="">No release</option>
              {releases.map((r) => <option key={r.id} value={r.id}>{r.version} · {r.title}</option>)}
            </select>
          </label>
        </div>
        <label className="cm-check"><input type="checkbox" checked={post.pinned} onChange={(e) => run(() => backend.patchPost(post.id, { pinned: e.target.checked }))} />Pin to the top of the community</label>

        <div className="cm-split">
          <section>
            <h3>Post a public update</h3>
            <div className="cm-quick">
              {["We've been seeing a lot of requests for this.", "We've started experimenting with a solution.", 'This is taking a little longer than expected.'].map((t) => <button key={t} type="button" onClick={() => setUpdate(t)}>{t}</button>)}
            </div>
            <textarea rows={3} value={update} onChange={(e) => setUpdate(e.target.value)} placeholder={STATUS_LINE[post.status]} aria-label="Public update" />
            <button type="button" className="an-btn dark sm" disabled={busy || !update.trim()} onClick={async () => { if (await run(() => backend.postUpdate(post, update.trim()))) setUpdate(''); }}>Post update</button>
            <p className="cm-dim small">Everyone sees this on the post. Followers get a notification.</p>
          </section>
          <section className="cm-private">
            <h3><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="5" y="9" width="10" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M7.5 9V7a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>Team notes</h3>
            <ul>{notes.map((n) => <li key={n.id}><b>{n.authorName}</b> <span className="cm-dim">{ago(n.createdAt)}</span><p>{n.text}</p></li>)}</ul>
            <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Only the team can see notes." aria-label="Team note" />
            <button type="button" className="an-btn ghost sm" disabled={busy || !note.trim()} onClick={async () => { if (await run(() => backend.addNote(post.id, note.trim()))) setNote(''); }}>Add note</button>
          </section>
        </div>
        {error && <p className="cm-err" role="alert">{error}</p>}
        <div className="cm-mfoot">
          <button type="button" className="cm-link danger" onClick={() => { if (confirm('Delete this post for everyone? This can’t be undone.')) run(async () => { await backend.deletePost(post.id); onClose(); }); }}>Delete post</button>
          <a className="cm-link" href={`#/p/${post.id}`}>Open the public page</a>
        </div>
      </div>
    </Modal>
  );
}

function ReleaseForm({ posts, onClose, edit }: { posts: Post[]; onClose: () => void; edit: Release | null }) {
  const { backend } = useCommunity();
  const [r, setR] = useState<Release>(edit ?? { id: '', version: '', title: '', date: dateOf(Date.now()), body: '', added: [], improved: [], fixed: [], postIds: [] });
  const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
  const [text, setText] = useState({ added: r.added.join('\n'), improved: r.improved.join('\n'), fixed: r.fixed.join('\n') });
  const { busy, error, run } = useAction();
  const shipped = posts.filter((p) => p.status === 'shipped' || p.status === 'ready');
  return (
    <Modal title="Release" onClose={onClose} wide>
      <h2 className="cm-mh">{edit ? `Edit ${edit.version}` : 'New release'}</h2>
      <form onSubmit={async (e) => {
        e.preventDefault();
        const out = { ...r, id: r.id || `r${Date.now().toString(36)}`, added: lines(text.added), improved: lines(text.improved), fixed: lines(text.fixed) };
        if (await run(async () => {
          await backend.saveRelease(out);
          for (const id of out.postIds) { const p = posts.find((x) => x.id === id); if (p && !p.releaseId) await backend.patchPost(id, { releaseId: out.id || null }); }
        })) onClose();
      }}>
        <div className="cm-grid2">
          <label className="cm-field"><span>Version</span><input value={r.version} onChange={(e) => setR({ ...r, version: e.target.value })} placeholder="0.3.0" required /></label>
          <label className="cm-field"><span>Date</span><input type="date" value={r.date} onChange={(e) => setR({ ...r, date: e.target.value })} required /></label>
        </div>
        <label className="cm-field"><span>Title</span><input value={r.title} onChange={(e) => setR({ ...r, title: e.target.value })} required /></label>
        <label className="cm-field"><span>A few words</span><textarea rows={2} value={r.body} onChange={(e) => setR({ ...r, body: e.target.value })} /></label>
        <div className="cm-grid3">
          {(['added', 'improved', 'fixed'] as const).map((k) => (
            <label key={k} className="cm-field"><span>{{ added: 'New', improved: 'Better', fixed: 'Fixed' }[k]} <em>(one per line)</em></span>
              <textarea rows={5} value={text[k]} onChange={(e) => setText({ ...text, [k]: e.target.value })} /></label>
          ))}
        </div>
        {shipped.length > 0 && (
          <fieldset className="cm-linkposts"><legend>Community posts in this release</legend>
            {shipped.map((p) => (
              <label key={p.id} className="cm-check"><input type="checkbox" checked={r.postIds.includes(p.id)} onChange={(e) => setR({ ...r, postIds: e.target.checked ? [...r.postIds, p.id] : r.postIds.filter((x) => x !== p.id) })} />{p.title}</label>
            ))}
          </fieldset>
        )}
        {error && <p className="cm-err">{error}</p>}
        <div className="cm-mfoot"><span /><button className="an-btn dark sm" disabled={busy}>{busy ? 'Saving…' : 'Publish'}</button></div>
      </form>
    </Modal>
  );
}

export function Admin({ open }: { open: string | null }) {
  const { backend, me, posts, releases, requireMe } = useCommunity();
  const [admin, setAdmin] = useState<Record<string, AdminDoc> | null>(null);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);
  const [release, setRelease] = useState<Release | null | 'new'>(null);
  const [showDeclined, setShowDeclined] = useState(false);
  const seed = useAction();

  useEffect(() => {
    if (!me?.team) return;
    const offs = [backend.watchAdmin(setAdmin), backend.watchTeam(setTeam)];
    return () => offs.forEach((f) => f());
  }, [backend, me?.team]);

  const all = useMemo(() => visible(posts), [posts]);
  const stageOf = (p: Post): Stage => admin?.[p.id]?.stage ?? STATUS_STAGE[p.status];
  const openPost = open ? all.find((p) => p.id === open) ?? null : null;

  if (!me?.team) {
    return (
      <section className="cm-hero small">
        <h1>For the <em>Anti team.</em></h1>
        <p className="cm-lede">This board is where the team sorts and answers what's shared in the community. Sign in with a team account to use it.</p>
        {backend.previewTeam ? (
          <button type="button" className="an-btn dark" onClick={() => requireMe(() => backend.previewTeam?.(true))}>Try the board in the preview</button>
        ) : (
          <button type="button" className="an-btn dark" onClick={() => requireMe()}>{me ? 'Signed in, but not on the team' : 'Sign in'}</button>
        )}
      </section>
    );
  }

  const drop = (stage: Stage) => (e: DragEvent) => {
    e.preventDefault(); setOver(null);
    const id = dragging ?? e.dataTransfer.getData('text/plain');
    setDragging(null);
    const p = all.find((x) => x.id === id);
    if (p && stageOf(p) !== stage) backend.move(p, stage);
  };
  const columns = showDeclined ? STAGES : STAGES.filter((s) => s !== 'declined');

  return (
    <div className="cm-admin">
      <div className="cm-adhead">
        <div><h1>Board</h1><p className="cm-dim">Drag a card to change its public status. Click it for updates, notes and the rest.</p></div>
        <div className="cm-adtools">
          <a className="an-btn ghost sm" href="../admin/waitlist/">Waitlist</a>
          <label className="cm-check"><input type="checkbox" checked={showDeclined} onChange={(e) => setShowDeclined(e.target.checked)} />Show Not planned</label>
          {posts && !all.some((p) => p.id === 'welcome') && (
            <button type="button" className="an-btn ghost sm" disabled={seed.busy} onClick={() => seed.run(() => backend.seed())}>{seed.busy ? 'Seeding…' : 'Seed starter posts'}</button>
          )}
          <button type="button" className="an-btn ghost sm" onClick={() => setRelease('new')}>New release</button>
          {backend.previewTeam && <button type="button" className="an-btn ghost sm" onClick={() => backend.previewTeam?.(false)}>Leave team preview</button>}
        </div>
      </div>
      {!posts || !admin ? <Loading /> : (
        <>
          {all.length === 0 && (
            <Empty>The community is empty. <button type="button" className="cm-link" disabled={seed.busy} onClick={() => seed.run(() => backend.seed())}>{seed.busy ? 'Adding…' : 'Add the starter posts'}</button>{seed.error && <span className="cm-err"> {seed.error}</span>}</Empty>
          )}
          <Stats posts={all} />
          <div className="cm-board">
            {columns.map((s) => {
              const cards = all.filter((p) => stageOf(p) === s).sort((a, z) => Number(z.pinned) - Number(a.pinned) || z.votes - a.votes);
              return (
                <section key={s} className={`cm-col${over === s ? ' over' : ''}`} aria-label={STAGE_LABEL[s]}
                  onDragOver={(e) => { e.preventDefault(); setOver(s); }} onDragLeave={() => setOver((o) => (o === s ? null : o))} onDrop={drop(s)}>
                  <h2>{STAGE_LABEL[s]}<span className="cm-count">{cards.length}</span></h2>
                  <p className="cm-dim small">Shows “{STATUS_LABEL[STAGE_STATUS[s]]}”</p>
                  {cards.map((p) => {
                    const a = admin[p.id];
                    return (
                      <a key={p.id} href={`#/admin/${p.id}`} className={`cm-kcard${dragging === p.id ? ' dragging' : ''}`} draggable
                        onDragStart={(e) => { e.dataTransfer.setData('text/plain', p.id); setDragging(p.id); }} onDragEnd={() => { setDragging(null); setOver(null); }}>
                        <span className="cm-meta"><KindChip k={p.kind} />{p.pinned && <span className="cm-pin">Pinned</span>}</span>
                        <b>{p.title}</b>
                        <span className="cm-kfoot">
                          <Avatar name={p.authorName} i={p.authorAvatar} size={18} /><span>{p.authorName}</span>
                          <span className="grow" />
                          <span>▲ {p.votes}</span><span>💬 {p.comments}</span><span className="cm-dim">{ago(p.createdAt).replace(' ago', '')}</span>
                        </span>
                        {a?.assignee && <span className="cm-assignee">{a.assignee}</span>}
                      </a>
                    );
                  })}
                </section>
              );
            })}
          </div>
          {releases && releases.length > 0 && (
            <div className="cm-adreleases">
              <h2>Releases</h2>
              {releases.map((r) => <button key={r.id} type="button" className="cm-pillbtn" onClick={() => setRelease(r)}>{r.version} · {r.title}</button>)}
            </div>
          )}
        </>
      )}
      {openPost && admin && <Drawer post={openPost} admin={admin[openPost.id]} team={team} posts={all} releases={releases ?? []} onClose={() => { location.hash = '#/admin'; }} />}
      {release && <ReleaseForm posts={all} edit={release === 'new' ? null : release} onClose={() => setRelease(null)} />}
    </div>
  );
}
