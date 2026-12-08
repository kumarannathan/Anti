// The two dialogs: joining (Google, email or anonymous) and sharing a post.
import { useMemo, useRef, useState } from 'react';
import { shrinkImage, type Entered } from './backend';
import { useAction, useCommunity } from './store';
import { AVATARS, KINDS, KIND_LONG, type Kind } from './types';
import { Avatar, Modal, StatusPill } from './ui';

export function JoinSheet() {
  const { backend, me, joinMode, closeJoin } = useCommunity();
  const [step, setStep] = useState<'choose' | 'email' | 'name'>(() => (joinMode === 'edit' || (me && !me.hasProfile) ? 'name' : 'choose'));
  const [create, setCreate] = useState(true);
  const [name, setName] = useState(me?.name ?? '');
  const [avatar, setAvatar] = useState(() => me?.avatar ?? Math.floor(Math.random() * AVATARS.length));
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const { busy, error, setError, run } = useAction();
  const clean = name.trim().replace(/\s+/g, ' ');
  const title = joinMode === 'post' ? 'Before you post' : joinMode === 'save' ? 'Keep your posts' : joinMode === 'edit' ? 'Your name and color' : 'Join the conversation';
  const go = (to: 'choose' | 'email') => { setError(''); setStep(to); };

  const enter = async (fn: () => Promise<Entered>) => {
    let r: Entered | undefined;
    if (!(await run(async () => { r = await fn(); }))) return;
    const { hasProfile, suggested } = r!;
    if (hasProfile) closeJoin(true);
    else { setName(suggested); setStep('name'); }
  };
  const anonymous = async () => { if (await run(() => backend.join('Anonymous', avatar))) closeJoin(true); };
  const submitName = async () => {
    if (clean.length < 1 || clean.length > 32) return;
    if (await run(() => (me ? backend.setProfile(clean, avatar) : backend.join(clean, avatar)))) closeJoin(true);
  };

  return (
    <Modal title={title} onClose={() => closeJoin(false)}>
      <h2 className="cm-mh">{title}</h2>
      {step === 'choose' ? (
        <>
          <p className="cm-msub">{joinMode === 'save' ? 'Sign in, and what you posted anonymously stays yours on any device.'
            : joinMode === 'post' ? 'Sign in to come back, edit it and hear back. Or post it anonymously.'
            : 'Sign in to edit your posts and hear back on any device, or stay anonymous.'}</p>
          <div className="cm-choose">
            <button type="button" className="an-btn dark" disabled={busy} onClick={() => enter(() => backend.google())}>Continue with Google</button>
            <button type="button" className="an-btn ghost" disabled={busy} onClick={() => go('email')}>Continue with email</button>
            {joinMode !== 'save' && <button type="button" className="an-btn ghost" disabled={busy} onClick={anonymous}>{joinMode === 'post' ? 'Post anonymously' : 'Stay anonymous'}</button>}
          </div>
          {joinMode !== 'save' && <p className="cm-dim small">Anonymous posts can only be edited from this browser.</p>}
          {error && <p className="cm-err" role="alert">{error}</p>}
        </>
      ) : step === 'email' ? (
        <form onSubmit={(e) => { e.preventDefault(); enter(() => backend.signIn(email.trim(), pw, create)); }}>
          <p className="cm-msub">{create ? "Make an account. It works in Anti's Settings too." : 'Sign in with your email and password.'}</p>
          <label className="cm-field"><span>Email</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" autoFocus required /></label>
          <label className="cm-field"><span>Password</span><input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={create ? 'new-password' : 'current-password'} minLength={create ? 6 : undefined} required /></label>
          <button type="button" className="cm-link" onClick={() => { setError(''); setCreate(!create); }}>{create ? 'I already have an account' : 'Make a new account'}</button>
          {error && <p className="cm-err" role="alert">{error}</p>}
          <div className="cm-mfoot">
            <button type="button" className="cm-link" onClick={() => go('choose')}>Back</button>
            <button className="an-btn dark sm" disabled={busy}>{busy ? 'One moment…' : create ? 'Sign up' : 'Sign in'}</button>
          </div>
        </form>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); submitName(); }}>
          <p className="cm-msub">Others see this name next to what you post.</p>
          <div className="cm-joinrow">
            <Avatar name={clean || '?'} i={avatar} size={48} />
            <label className="cm-field grow">
              <span>Your name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={32} placeholder="Ada" autoComplete="nickname" autoFocus required />
            </label>
          </div>
          <div className="cm-colors" role="radiogroup" aria-label="Color">
            {AVATARS.map((c, i) => <button key={c} type="button" role="radio" aria-checked={avatar === i} aria-label={`Color ${i + 1}`} style={{ background: c }} onClick={() => setAvatar(i)} />)}
          </div>
          {error && <p className="cm-err" role="alert">{error}</p>}
          <div className="cm-mfoot">
            <span />
            <button className="an-btn dark sm" disabled={busy || !clean}>{busy ? 'Saving…' : joinMode === 'post' ? 'Post' : me?.hasProfile ? 'Save' : 'Join'}</button>
          </div>
        </form>
      )}
    </Modal>
  );
}

const words = (s: string) => s.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];
const STOP = new Set(['the', 'and', 'for', 'with', 'when', 'that', 'this', 'from', 'would', 'could', 'should', 'like', 'have', 'into', 'just', 'some', 'even', 'make']);

export function ShareSheet({ onClose, onDone }: { onClose: () => void; onDone: (id: string) => void }) {
  const { backend, posts, requireMe } = useCommunity();
  const [kind, setKind] = useState<Kind>('idea');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const { busy, error, setError, run } = useAction();

  // posts that share words with the title: shown before posting, so people can add to one instead
  const similar = useMemo(() => {
    const w = words(title).filter((x) => !STOP.has(x));
    if (w.length === 0 || !posts) return [];
    return posts.filter((p) => !p.mergedInto)
      .map((p) => { const pw = new Set(words(`${p.title} ${p.body}`)); return { p, score: w.filter((x) => pw.has(x) || [...pw].some((y) => y.startsWith(x) || x.startsWith(y))).length }; })
      .filter((x) => x.score >= Math.min(2, w.length)).sort((a, z) => z.score - a.score).slice(0, 3).map((x) => x.p);
  }, [title, posts]);

  const pick = async (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) { setError('That file isn’t an image.'); return; }
    await run(async () => setImage(await shrinkImage(f)));
  };
  const ok = title.trim().length >= 4;
  // anyone can write; who they are is only asked once there is something to post
  const submit = () => requireMe(async () => {
    let id = '';
    if (await run(async () => { id = await backend.createPost({ kind, title: title.trim(), body: body.trim(), image }); })) onDone(id);
  }, 'post');

  return (
    <Modal title="Share something" onClose={onClose} wide>
      <h2 className="cm-mh">What's on your mind?</h2>
      <p className="cm-msub">We'd love to hear what you think. Write it however it comes out.</p>
      {preview ? (
        <div className="cm-preview">
          <div className="cm-preview-card">
            <div className="cm-meta"><span className={`cm-kind k-${kind}`}>{KIND_LONG[kind]}</span><StatusPill s="new" /></div>
            <h3>{title.trim()}</h3>
            {body.trim() && <p>{body.trim()}</p>}
            {image && <img src={image} alt="Your attachment" />}
          </div>
          {error && <p className="cm-err" role="alert">{error}</p>}
          <div className="cm-mfoot">
            <button type="button" className="cm-link" onClick={() => setPreview(false)}>Keep editing</button>
            <button type="button" className="an-btn dark sm" disabled={busy} onClick={submit}>{busy ? 'Sharing…' : 'Share it'}</button>
          </div>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (ok) setPreview(true); }}>
          <fieldset className="cm-kinds">
            <legend>What would you like to share?</legend>
            {KINDS.map((k) => (
              <label key={k} className={kind === k ? 'on' : ''}>
                <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} />{KIND_LONG[k]}
              </label>
            ))}
          </fieldset>
          <label className="cm-field"><span>Give it a title</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder={kind === 'bug' ? 'Tabs disappear after a restart' : 'A way to…'} required />
          </label>
          {similar.length > 0 && (
            <div className="cm-similar" aria-live="polite">
              <span>Is it one of these? You can add your voice there instead.</span>
              {similar.map((p) => <a key={p.id} href={`#/p/${p.id}`} onClick={onClose}><b>{p.title}</b><small>{p.votes} votes · {p.comments} comments</small></a>)}
            </div>
          )}
          <label className="cm-field"><span>Tell us more <em>(optional)</em></span>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} rows={5} placeholder={kind === 'bug' ? 'What happened, and what did you expect?' : 'Why it would help, or how you picture it.'} />
          </label>
          <div className="cm-attach">
            {image ? (
              <span className="cm-thumb"><img src={image} alt="" /><button type="button" onClick={() => setImage(null)}>Remove</button></span>
            ) : (
              <button type="button" className="cm-link" onClick={() => file.current?.click()}>
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13.5 6.5l-6 6a1.8 1.8 0 0 0 2.5 2.5l6.2-6.2a3.3 3.3 0 0 0-4.7-4.7L5.3 10.3a4.8 4.8 0 0 0 6.8 6.8l4.4-4.4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                Add a screenshot
              </button>
            )}
            <input ref={file} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
          </div>
          {error && <p className="cm-err" role="alert">{error}</p>}
          <div className="cm-mfoot">
            <span />
            <button className="an-btn dark sm" disabled={!ok || busy}>Preview</button>
          </div>
        </form>
      )}
    </Modal>
  );
}
