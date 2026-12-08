import { useEffect, useMemo, useState } from 'react';
import { useAction, useCommunity } from './store';
import { STATUS_LABEL, type Comment, type Post, type Status, type Update } from './types';
import { Avatar, Empty, KindChip, Loading, StatusPill, TeamBadge, VoteButton, ago, fullDate, shortDate } from './ui';

// The public steps every post can walk through. "Getting ready" counts as the building step; "Not planned" ends early.
const STEPS: { at: Status[]; label: string }[] = [
  { at: ['new'], label: 'Posted' },
  { at: ['looking'], label: 'Looking' },
  { at: ['planned'], label: 'Planned' },
  { at: ['working', 'ready'], label: 'Building' },
  { at: ['shipped'], label: 'Shipped' },
];
const stepOf = (s: Status) => STEPS.findIndex((x) => x.at.includes(s));

function Tracker({ post, updates }: { post: Post; updates: Update[] }) {
  if (post.status === 'declined') {
    const u = [...updates].reverse().find((x) => x.status === 'declined');
    return <div className="cm-declined"><StatusPill s="declined" />{u && <span className="cm-dim">{shortDate(u.createdAt)}</span>}</div>;
  }
  const cur = stepOf(post.status);
  const when = (i: number) => (i === 0 ? post.createdAt : [...updates].reverse().find((u) => u.status && STEPS[i].at.includes(u.status))?.createdAt);
  return (
    <ol className="cm-track" aria-label={`Status: ${STATUS_LABEL[post.status]}`}>
      {STEPS.map((s, i) => {
        const t = when(i);
        return (
          <li key={s.label} className={i < cur ? 'done' : i === cur ? 'now' : ''} aria-current={i === cur ? 'step' : undefined}>
            <i aria-hidden="true" />
            <b>{i === 3 && post.status === 'ready' ? 'Getting ready' : s.label}</b>
            {i <= cur && t ? <span>{shortDate(t)}</span> : null}
          </li>
        );
      })}
    </ol>
  );
}

function Composer({ post, parent, onDone, autoFocus }: { post: Post; parent: Comment | null; onDone?: () => void; autoFocus?: boolean }) {
  const { backend, me, requireMe } = useCommunity();
  const [text, setText] = useState('');
  const { busy, error, run } = useAction();
  const send = () => requireMe(async () => { if (await run(() => backend.comment(post, text.trim(), parent))) { setText(''); onDone?.(); } });
  return (
    <form className={`cm-composer${parent ? ' reply' : ''}`} onSubmit={(e) => { e.preventDefault(); if (text.trim()) send(); }}>
      {me?.hasProfile && <Avatar name={me.name} i={me.avatar} team={me.team} size={30} />}
      <div className="grow">
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={parent ? 2 : 3} maxLength={4000} autoFocus={autoFocus}
          placeholder={parent ? `Reply to ${parent.authorName}` : me?.team ? 'Reply as the Anti team' : 'Add to the conversation'} aria-label={parent ? 'Your reply' : 'Your comment'} />
        {error && <p className="cm-err" role="alert">{error}</p>}
        <div className="cm-composer-foot">
          {parent && <button type="button" className="cm-link" onClick={onDone}>Cancel</button>}
          <button className="an-btn dark sm" disabled={busy || !text.trim()}>{busy ? 'Posting…' : parent ? 'Reply' : 'Comment'}</button>
        </div>
      </div>
    </form>
  );
}

function Thread({ post, all, parent, depth }: { post: Post; all: Comment[]; parent: string | null; depth: number }) {
  const { me, backend } = useCommunity();
  const [replying, setReplying] = useState<string | null>(null);
  const kids = all.filter((c) => c.parentId === parent);
  if (!kids.length) return null;
  return (
    <ul className={`cm-thread${depth ? ' nested' : ''}`}>
      {kids.map((c) => (
        <li key={c.id} id={`c-${c.id}`} className={c.team ? 'team' : ''}>
          <div className="cm-comment">
            <Avatar name={c.authorName} i={c.authorAvatar} team={c.team} size={30} />
            <div className="grow">
              <div className="cm-chead"><b>{c.authorName}</b>{c.team && <TeamBadge />}<span className="cm-dim">{ago(c.createdAt)}</span></div>
              {c.removed ? <p className="cm-removed">Removed by the team.</p> : <p className="cm-cbody">{c.body}</p>}
              {!c.removed && (
                <div className="cm-cactions">
                  <button type="button" className="cm-link" onClick={() => setReplying(replying === c.id ? null : c.id)}>Reply</button>
                  {me?.team && <button type="button" className="cm-link danger" onClick={() => { if (confirm('Remove this comment? Its replies stay.')) backend.removeComment(post.id, c.id); }}>Remove</button>}
                </div>
              )}
              {replying === c.id && <Composer post={post} parent={c} onDone={() => setReplying(null)} autoFocus />}
            </div>
          </div>
          <Thread post={post} all={all} parent={c.id} depth={Math.min(depth + 1, 3)} />
        </li>
      ))}
    </ul>
  );
}

export function PostPage({ id }: { id: string }) {
  const { backend, me, mine, requireMe, posts } = useCommunity();
  const [post, setPost] = useState<Post | null | undefined>(undefined);
  const [comments, setComments] = useState<Comment[]>([]);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ title: '', body: '' });
  const edit = useAction();

  useEffect(() => {
    setPost(undefined);
    const offs = [backend.watchPost(id, setPost), backend.watchComments(id, setComments), backend.watchUpdates(id, setUpdates), backend.watchImages(id, setImages)];
    return () => offs.forEach((f) => f());
  }, [backend, id]);
  useEffect(() => { if (post) document.title = `${post.title} · Anti community`; return () => { document.title = 'Anti community'; }; }, [post]);

  // a post merged into another sends readers on to that one
  const target = useMemo(() => (post?.mergedInto ? posts?.find((p) => p.id === post.mergedInto) : null), [post, posts]);

  if (post === undefined) return <Loading />;
  if (post === null) return <Empty>That post isn't here anymore. <a className="cm-link" href="#/">Back to the community</a></Empty>;

  const following = mine.follows.has(post.id);
  const team = post.authorUid === 'team';
  const share = async () => {
    try { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* the URL is in the address bar */ }
  };

  return (
    <article className="cm-post">
      <a className="cm-back" href="#/"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4.75L6.75 10 12 15.25" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>All posts</a>
      {post.mergedInto && (
        <div className="cm-merged">This was merged into {target ? <a href={`#/p/${target.id}`}>{target.title}</a> : 'another post'}. Votes and the conversation continue there.</div>
      )}
      <div className="cm-post-grid">
        <div className="cm-post-main">
          <div className="cm-post-card">
            <div className="cm-meta">
              <KindChip k={post.kind} />
              {post.status !== 'new' && <StatusPill s={post.status} />}
              {post.pinned && <span className="cm-pin">Pinned</span>}
            </div>
            {editing ? (
              <form className="cm-editform" onSubmit={async (e) => { e.preventDefault(); if (await edit.run(() => backend.editPost(post.id, draft.title.trim(), draft.body.trim()))) setEditing(false); }}>
                <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} maxLength={120} minLength={4} required aria-label="Title" />
                <textarea value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} maxLength={4000} rows={5} aria-label="Description" />
                {edit.error && <p className="cm-err">{edit.error}</p>}
                <div className="cm-composer-foot"><button type="button" className="cm-link" onClick={() => setEditing(false)}>Cancel</button><button className="an-btn dark sm" disabled={edit.busy}>Save</button></div>
              </form>
            ) : (
              <>
                <h1>{post.title}</h1>
                <div className="cm-by">
                  <Avatar name={post.authorName} i={post.authorAvatar} team={team} size={22} />
                  <span>{team ? <>Posted by the <TeamBadge /></> : <>{post.authorName}</>}</span><span className="cm-dot">·</span>
                  <time dateTime={new Date(post.createdAt).toISOString()} title={fullDate(post.createdAt)}>{ago(post.createdAt)}</time>
                  {post.editedAt && <><span className="cm-dot">·</span><span className="cm-dim">edited</span></>}
                  {me?.uid === post.authorUid && <><span className="cm-dot">·</span><button type="button" className="cm-link" onClick={() => { setDraft({ title: post.title, body: post.body }); setEditing(true); }}>Edit</button></>}
                </div>
                {post.body && <div className="cm-body">{post.body.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}</div>}
              </>
            )}
            {images.length > 0 && <div className="cm-images">{images.filter((s) => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s)).map((src, i) => <img key={i} src={src} alt={`Attachment ${i + 1}`} />)}</div>}

            <div className="cm-actions">
              <VoteButton post={post} big />
              <button type="button" className={`cm-pillbtn${following ? ' on' : ''}`} aria-pressed={following} onClick={() => requireMe(() => backend.follow(post.id, !following))}>
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.5a4.5 4.5 0 0 0-4.5 4.5v2.6L4 13.5h12l-1.5-2.9V8A4.5 4.5 0 0 0 10 3.5zM8.2 15.5a1.9 1.9 0 0 0 3.6 0" fill={following ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
                {following ? 'Following' : 'Follow'}
              </button>
              <button type="button" className="cm-pillbtn" onClick={share}>{copied ? 'Copied' : 'Copy link'}</button>
              {me?.team && <a className="cm-pillbtn" href={`#/admin/${post.id}`}>Board</a>}
            </div>
          </div>

          <section className="cm-convo" aria-labelledby="convo-h">
            <h2 id="convo-h">{comments.length ? `${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}` : 'Start the conversation'}</h2>
            <Composer post={post} parent={null} />
            <Thread post={post} all={comments} parent={null} depth={0} />
          </section>
        </div>

        <aside className="cm-post-side">
          <div className="cm-side-card">
            <h2>Status</h2>
            <Tracker post={post} updates={updates} />
          </div>
          {updates.length > 0 && (
            <div className="cm-side-card">
              <h2>Updates</h2>
              <ul className="cm-updates">
                {[...updates].reverse().map((u) => (
                  <li key={u.id}>
                    <div className="cm-chead"><TeamBadge /><span className="cm-dim">{ago(u.createdAt)}</span></div>
                    {u.status && <StatusPill s={u.status} />}
                    <p>{u.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
