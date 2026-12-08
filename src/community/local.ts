// The preview: the same community, kept in this browser's storage. Used only when Firestore can't be reached or its
// rules aren't deployed yet, so the pages can be tried before the backend is set up. The page says so while it's on.
import { needMe, notTeam, type Backend, type Mine } from './backend';
import { SEED_VERSION, buildSeed } from './seed';
import { STAGE_STATUS, STATUS_LINE, STATUS_STAGE, type AdminDoc, type Comment, type Me, type Note, type Notice, type Post, type Release, type Update } from './types';

const KEY = 'anti-community-preview';

interface State {
  seedVersion?: number;
  me: Me | null;
  posts: Record<string, Post>;
  comments: Record<string, Comment[]>;
  updates: Record<string, Update[]>;
  images: Record<string, string[]>;
  votes: string[];
  follows: string[];
  releases: Release[];
  admin: Record<string, AdminDoc>;
  notes: Record<string, Note[]>;
  notices: Notice[];
}

function fresh(): State {
  const { posts, releases } = buildSeed();
  const s: State = { seedVersion: SEED_VERSION, me: null, posts: {}, comments: {}, updates: {}, images: {}, votes: [], follows: [], releases, admin: {}, notes: {}, notices: [] };
  posts.forEach((p, i) => {
    s.posts[p.id] = { id: p.id, ...p.post };
    s.comments[p.id] = p.comments;
    s.updates[p.id] = p.updates.map((u, k) => ({ id: `u${i}-${k}`, ...u }));
    s.admin[p.id] = { stage: p.stage, assignee: null, updatedAt: Date.now() };
  });
  return s;
}

function mergeSeed(s: State): State {
  if (s.seedVersion === SEED_VERSION) return s;
  const f = fresh();
  for (const [id, post] of Object.entries(f.posts)) {
    const existing = s.posts[id];
    if (!existing || existing.authorUid.startsWith('seed-') || existing.authorUid === 'team') {
      s.posts[id] = post;
      s.comments[id] = f.comments[id] ?? [];
      s.updates[id] = f.updates[id] ?? [];
      s.admin[id] = f.admin[id];
    }
  }
  const byRel = new Map(f.releases.map((r) => [r.id, r]));
  s.releases = [
    ...f.releases,
    ...s.releases.filter((r) => !byRel.has(r.id)),
  ];
  s.seedVersion = SEED_VERSION;
  return s;
}

const uid = () => Math.random().toString(36).slice(2, 12);

export function createLocal(): Backend {
  let s: State;
  try { s = JSON.parse(localStorage.getItem(KEY) || '') as State; if (!s.posts) throw 0; s = mergeSeed(s); } catch { s = fresh(); }
  const subs = new Set<() => void>();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* full or blocked: keeps working for this visit */ } };
  // every change re-runs the watchers on the next tick, like a snapshot arriving
  const changed = () => { save(); queueMicrotask(() => subs.forEach((f) => f())); };
  const watch = (fn: () => void) => { fn(); subs.add(fn); return () => { subs.delete(fn); }; };
  const need = () => { if (!s.me?.hasProfile) throw needMe(); return s.me; };
  const needTeam = () => { if (!s.me?.team) throw notTeam(); return s.me; };
  const wait = () => new Promise((r) => setTimeout(r, 120));
  const touch = (id: string) => { const p = s.posts[id]; if (p) p.activityAt = Date.now(); };
  const notice = (n: Omit<Notice, 'id' | 'read' | 'createdAt'>) => { s.notices.unshift({ ...n, id: uid(), read: false, createdAt: Date.now() }); };

  const b: Backend = {
    kind: 'preview',
    onMe(cb) { return watch(() => cb(s.me ? { ...s.me } : null)); },
    async join(name, avatar) {
      await wait();
      s.me = { uid: s.me?.uid ?? `you-${uid()}`, name, avatar, team: s.me?.team ?? false, anonymous: true, email: null, hasProfile: true };
      changed();
    },
    async signIn() { await wait(); throw new Error('Signing in needs the real database. In the preview, stay anonymous.'); },
    async google() { await wait(); throw new Error('Signing in needs the real database. In the preview, stay anonymous.'); },
    async signOut() { s.me = null; s.votes = []; s.follows = []; changed(); },
    async setProfile(name, avatar) { const m = need(); m.name = name; m.avatar = avatar; changed(); },

    watchPosts(cb) { return watch(() => cb(Object.values(s.posts).map((p) => ({ ...p })))); },
    watchPost(id, cb) { return watch(() => cb(s.posts[id] ? { ...s.posts[id] } : null)); },
    watchComments(id, cb) { return watch(() => cb([...(s.comments[id] ?? [])])); },
    watchUpdates(id, cb) { return watch(() => cb([...(s.updates[id] ?? [])])); },
    watchImages(id, cb) { return watch(() => cb([...(s.images[id] ?? [])])); },
    watchMine(cb) { return watch(() => cb({ votes: new Set(s.votes), follows: new Set(s.follows) } as Mine)); },
    watchReleases(cb) { return watch(() => cb([...s.releases].sort((a, z) => z.date.localeCompare(a.date)))); },
    watchNotices(cb) { return watch(() => cb(s.me ? [...s.notices] : [])); },
    watchTeam(cb) { return watch(() => cb(s.me?.team ? [{ uid: s.me.uid, name: s.me.name }] : [])); },

    async createPost(p) {
      const m = need(); await wait();
      const id = uid(), now = Date.now();
      s.posts[id] = { id, kind: p.kind, title: p.title, body: p.body, authorUid: m.uid, authorName: m.name, authorAvatar: m.avatar, status: 'new', votes: 0, comments: 0,
        createdAt: now, activityAt: now, statusAt: null, pinned: false, mergedInto: null, releaseId: null, images: p.image ? 1 : 0, editedAt: null, lastComment: null };
      if (p.image) s.images[id] = [p.image];
      s.admin[id] = { stage: 'inbox', assignee: null, updatedAt: now };
      s.follows.push(id);
      changed();
      return id;
    },
    async editPost(id, title, body) { need(); const p = s.posts[id]; Object.assign(p, { title, body, editedAt: Date.now() }); touch(id); changed(); },
    async vote(post, on) {
      need();
      const p = s.posts[post.id], has = s.votes.includes(post.id);
      if (on === has) return;
      s.votes = on ? [...s.votes, post.id] : s.votes.filter((x) => x !== post.id);
      p.votes += on ? 1 : -1;
      changed();
    },
    async follow(postId, on) { need(); s.follows = on ? [...new Set([...s.follows, postId])] : s.follows.filter((x) => x !== postId); changed(); },
    async comment(post, body, parent) {
      const m = need(); await wait();
      const c: Comment = { id: uid(), authorUid: m.uid, authorName: m.name, authorAvatar: m.avatar, body, parentId: parent?.id ?? null, team: m.team, removed: false, createdAt: Date.now() };
      (s.comments[post.id] ??= []).push(c);
      const p = s.posts[post.id]; p.comments++; p.lastComment = c.id; touch(post.id);
      // the preview has one person, so it pretends someone answered: a reply notification shows how they look
      if (!m.team) setTimeout(() => { notice({ kind: 'reply', postId: post.id, postTitle: post.title, fromName: 'Priya', text: 'Good point, I hadn’t thought of that.' }); changed(); }, 2500);
      changed();
    },
    async markRead(ids) { s.notices.forEach((n) => { if (ids.includes(n.id)) n.read = true; }); changed(); },

    watchAdmin(cb) { return watch(() => cb({ ...s.admin })); },
    watchNotes(postId, cb) { return watch(() => cb([...(s.notes[postId] ?? [])])); },
    async move(post, stage, text) {
      const m = needTeam();
      const status = STAGE_STATUS[stage], p = s.posts[post.id];
      s.admin[post.id] = { ...(s.admin[post.id] ?? { assignee: null }), stage, updatedAt: Date.now() };
      if (status !== p.status) {
        p.status = status; p.statusAt = Date.now(); touch(post.id);
        (s.updates[post.id] ??= []).push({ id: uid(), text: text || STATUS_LINE[status], authorName: m.name || 'Anti team', status, createdAt: Date.now() });
        if (s.follows.includes(post.id)) notice({ kind: status === 'shipped' ? 'shipped' : 'status', postId: post.id, postTitle: p.title, fromName: 'Anti team', text: text || STATUS_LINE[status] });
      }
      changed();
    },
    async postUpdate(post, text) {
      const m = needTeam();
      (s.updates[post.id] ??= []).push({ id: uid(), text, authorName: m.name || 'Anti team', status: null, createdAt: Date.now() });
      touch(post.id); changed();
    },
    async addNote(postId, text) { const m = needTeam(); (s.notes[postId] ??= []).push({ id: uid(), text, authorName: m.name, createdAt: Date.now() }); changed(); },
    async patchPost(id, patch) { needTeam(); Object.assign(s.posts[id], patch); changed(); },
    async assign(postId, assignee) { needTeam(); s.admin[postId] = { ...(s.admin[postId] ?? { stage: STATUS_STAGE[s.posts[postId].status] }), assignee, updatedAt: Date.now() }; changed(); },
    async removeComment(postId, cid) { needTeam(); const c = s.comments[postId]?.find((x) => x.id === cid); if (c) { c.removed = true; c.body = ''; } changed(); },
    async deletePost(id) { needTeam(); delete s.posts[id]; delete s.admin[id]; changed(); },
    async saveRelease(r) {
      needTeam();
      const rel = { ...r, id: r.id || uid() };
      s.releases = [...s.releases.filter((x) => x.id !== rel.id), rel];
      changed();
    },
    async seed() { needTeam(); const me = s.me; s = fresh(); s.me = me; changed(); },
    previewTeam(on) { if (s.me) { s.me.team = on; if (on && !s.me.name) s.me.name = 'Anti team'; changed(); } },
    previewReset() { localStorage.removeItem(KEY); s = fresh(); changed(); },
  };
  return b;
}
