// The community on Firestore and Firebase Authentication, in Anti's project (the same one the apps sign in to).
// What each signed-in or signed-out visitor may read and write is enforced by firebase/firestore.rules, not here.
import {
  EmailAuthProvider, GoogleAuthProvider, createUserWithEmailAndPassword, linkWithCredential, linkWithPopup, onAuthStateChanged,
  signInAnonymously, signInWithCredential, signInWithEmailAndPassword, signInWithPopup, signOut, type AuthError, type User,
} from 'firebase/auth';
import {
  Timestamp, collection, deleteDoc, doc, getDoc, getDocs, increment, limit, onSnapshot,
  orderBy, query, serverTimestamp, setDoc, updateDoc, where, writeBatch, type DocumentData, type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { getFirebaseServices } from '../lib/firebase';
import { needMe, notTeam, type Backend, type Mine, type Unsub } from './backend';
import { buildSeed } from './seed';
import { STAGE_STATUS, STATUS_LINE, type AdminDoc, type Comment, type Me, type Notice, type Post, type Release, type Update } from './types';

const ms = (v: unknown) => (v instanceof Timestamp ? v.toMillis() : typeof v === 'number' ? v : v == null ? null : Date.now());
const at = (v: unknown) => ms(v) ?? Date.now();
const data = (s: QueryDocumentSnapshot<DocumentData>) => s.data({ serverTimestamps: 'estimate' });

function toPost(id: string, d: DocumentData): Post {
  return {
    id, kind: d.kind, title: d.title, body: d.body ?? '', authorUid: d.authorUid, authorName: d.authorName, authorAvatar: d.authorAvatar ?? 0,
    status: d.status, votes: d.votes ?? 0, comments: d.comments ?? 0, createdAt: at(d.createdAt), activityAt: at(d.activityAt), statusAt: ms(d.statusAt),
    pinned: !!d.pinned, mergedInto: d.mergedInto ?? null, releaseId: d.releaseId ?? null, images: d.images ?? 0, editedAt: ms(d.editedAt), lastComment: d.lastComment ?? null,
  };
}
const toComment = (id: string, d: DocumentData): Comment => ({
  id, authorUid: d.authorUid, authorName: d.authorName, authorAvatar: d.authorAvatar ?? 0, body: d.body ?? '', parentId: d.parentId ?? null,
  team: !!d.team, removed: !!d.removed, createdAt: at(d.createdAt),
});
const toUpdate = (id: string, d: DocumentData): Update => ({ id, text: d.text, authorName: d.authorName, status: d.status ?? null, createdAt: at(d.createdAt) });

/** A fake uid in the starter posts: nobody to notify. */
const real = (uid: string) => !!uid && !uid.startsWith('seed-') && uid !== 'team';

export function createFirestore(useEmulator: boolean): { backend: Backend; probe: () => Promise<void> } {
  const { auth, db } = getFirebaseServices(useEmulator);

  const posts = collection(db, 'community_posts');
  const P = (id: string) => doc(db, 'community_posts', id);
  const voteRef = (uid: string, pid: string) => doc(db, 'community_votes', `${uid}_${pid}`);
  const followRef = (uid: string, pid: string) => doc(db, 'community_follows', `${uid}_${pid}`);

  // who's here: the Firebase user, their community profile and whether they're on the team
  let me: Me | null = null;
  const meSubs = new Set<(m: Me | null) => void>();
  const emit = () => meSubs.forEach((f) => f(me));
  let stopMember: Unsub | null = null;
  onAuthStateChanged(auth, async (u: User | null) => {
    stopMember?.(); stopMember = null;
    if (!u) { me = null; emit(); return; }
    let team = false;
    try { team = (await getDoc(doc(db, 'community_team', u.uid))).exists(); } catch { /* treated as not on the team */ }
    stopMember = onSnapshot(doc(db, 'community_members', u.uid), (s) => {
      const d = s.data();
      me = { uid: u.uid, name: d?.name ?? '', avatar: d?.avatar ?? 0, team, anonymous: u.isAnonymous, email: u.email, hasProfile: s.exists() };
      emit();
    }, () => { me = { uid: u.uid, name: '', avatar: 0, team, anonymous: u.isAnonymous, email: u.email, hasProfile: false }; emit(); });
  });
  const need = () => { if (!me?.hasProfile) throw needMe(); return me; };
  // auth and the profile arrive a moment after a call returns, and the next action (the post being written) needs them
  const until = (ok: (m: Me) => boolean) => new Promise<Me>((res) => {
    const check = (m: Me | null) => { if (m && ok(m)) { meSubs.delete(check); res(m); } };
    meSubs.add(check); check(me);
  });
  const entered = async (user: User) => {
    // linking keeps the uid, so no auth change fires: update who this is by hand
    if (me?.uid === user.uid) { me = { ...me, anonymous: user.isAnonymous, email: user.email ?? user.providerData[0]?.email ?? null }; emit(); }
    const m = await until((x) => x.uid === user.uid);
    return { hasProfile: m.hasProfile, suggested: (user.displayName ?? '').split(' ')[0].slice(0, 32) };
  };
  const anonymousUser = () => (auth.currentUser?.isAnonymous ? auth.currentUser : null);
  const needTeam = () => { if (!me?.team) throw notTeam(); return me; };

  async function notify(uids: string[], n: Pick<Notice, 'kind' | 'postId' | 'postTitle' | 'text'>, id?: string) {
    const who = me;
    if (!who) return;
    const to = [...new Set(uids)].filter((u) => real(u) && u !== who.uid);
    if (!to.length) return;
    // shortcut: one batch, so more than 500 followers get nothing; chunk it when a post gets that popular
    const b = writeBatch(db);
    for (const uid of to) {
      const box = collection(db, 'community_members', uid, 'notifications');
      b.set(id ? doc(box, id) : doc(box), { ...n, postTitle: n.postTitle.slice(0, 120), text: n.text.slice(0, 280), fromUid: who.uid, fromName: who.name || 'Anti team', read: false, createdAt: serverTimestamp() });
    }
    await b.commit().catch(() => { /* a notification that can't be written shouldn't undo the action itself */ });
  }
  async function followers(postId: string) {
    const s = await getDocs(query(collection(db, 'community_follows'), where('postId', '==', postId)));
    return s.docs.map((d) => d.data().uid as string);
  }

  const backend: Backend = {
    kind: 'firestore',
    onMe(cb) { meSubs.add(cb); cb(me); return () => { meSubs.delete(cb); }; },

    async join(name, avatar) {
      if (!auth.currentUser) await signInAnonymously(auth);
      await backend.setProfile(name, avatar);
    },
    async signIn(email, password, create) {
      if (!create) return entered((await signInWithEmailAndPassword(auth, email, password)).user);
      const anon = anonymousUser();
      if (anon) return entered((await linkWithCredential(anon, EmailAuthProvider.credential(email, password))).user);
      return entered((await createUserWithEmailAndPassword(auth, email, password)).user);
    },
    async google() {
      // nothing may be awaited before the popup opens, or the browser blocks it
      const provider = new GoogleAuthProvider();
      const anon = anonymousUser();
      if (!anon) return entered((await signInWithPopup(auth, provider)).user);
      try { return await entered((await linkWithPopup(anon, provider)).user); }
      catch (e) {
        // shortcut: that Google account already exists, so switch to it; the anonymous posts stay under the old id
        const cred = GoogleAuthProvider.credentialFromError(e as AuthError);
        if (!cred) throw e;
        return entered((await signInWithCredential(auth, cred)).user);
      }
    },
    async signOut() { await signOut(auth); },
    async setProfile(name, avatar) {
      const u = auth.currentUser;
      if (!u) throw needMe();
      const ref = doc(db, 'community_members', u.uid);
      if ((await getDoc(ref)).exists()) await updateDoc(ref, { name, avatar });
      else await setDoc(ref, { name, avatar, createdAt: serverTimestamp() });
      await until((m) => m.uid === u.uid && m.hasProfile && m.name === name && m.avatar === avatar);
    },

    watchPosts(cb) {
      return onSnapshot(query(posts, orderBy('createdAt', 'desc'), limit(500)), (s) => cb(s.docs.map((d) => toPost(d.id, data(d)))));
    },
    watchPost(id, cb) {
      return onSnapshot(P(id), (s) => cb(s.exists() ? toPost(s.id, s.data({ serverTimestamps: 'estimate' })) : null), () => cb(null));
    },
    watchComments(id, cb) {
      return onSnapshot(query(collection(db, 'community_posts', id, 'comments'), orderBy('createdAt')), (s) => cb(s.docs.map((d) => toComment(d.id, data(d)))));
    },
    watchUpdates(id, cb) {
      return onSnapshot(query(collection(db, 'community_posts', id, 'updates'), orderBy('createdAt')), (s) => cb(s.docs.map((d) => toUpdate(d.id, data(d)))));
    },
    watchImages(id, cb) {
      return onSnapshot(query(collection(db, 'community_posts', id, 'images'), orderBy('createdAt')), (s) => cb(s.docs.map((d) => d.data().data as string)), () => cb([]));
    },
    watchMine(cb) {
      let stop: Unsub[] = [];
      const off = backend.onMe((m) => {
        stop.forEach((f) => f()); stop = [];
        const mine: Mine = { votes: new Set(), follows: new Set() };
        cb(mine);
        if (!m) return;
        stop.push(onSnapshot(query(collection(db, 'community_votes'), where('uid', '==', m.uid)), (s) => { mine.votes = new Set(s.docs.map((d) => d.data().postId)); cb({ ...mine }); }, () => {}));
        stop.push(onSnapshot(query(collection(db, 'community_follows'), where('uid', '==', m.uid)), (s) => { mine.follows = new Set(s.docs.map((d) => d.data().postId)); cb({ ...mine }); }, () => {}));
      });
      return () => { off(); stop.forEach((f) => f()); };
    },
    watchReleases(cb) {
      return onSnapshot(query(collection(db, 'community_releases'), orderBy('date', 'desc')), (s) => cb(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Release, 'id'>) }))));
    },
    watchNotices(cb) {
      let stop: Unsub | null = null;
      const off = backend.onMe((m) => {
        stop?.(); stop = null;
        if (!m) { cb([]); return; }
        stop = onSnapshot(query(collection(db, 'community_members', m.uid, 'notifications'), orderBy('createdAt', 'desc'), limit(40)),
          (s) => cb(s.docs.map((d) => { const x = data(d); return { id: d.id, kind: x.kind, postId: x.postId, postTitle: x.postTitle, fromName: x.fromName, text: x.text, read: !!x.read, createdAt: at(x.createdAt) }; })), () => cb([]));
      });
      return () => { off(); stop?.(); };
    },
    watchTeam(cb) {
      return onSnapshot(collection(db, 'community_team'), (s) => cb(s.docs.map((d) => ({ uid: d.id, name: d.data().name ?? 'Anti team' }))), () => cb([]));
    },

    async createPost(p) {
      const m = need();
      const ref = doc(posts);
      const b = writeBatch(db);
      b.set(ref, {
        kind: p.kind, title: p.title, body: p.body, authorUid: m.uid, authorName: m.name, authorAvatar: m.avatar, status: 'new', votes: 0, comments: 0,
        createdAt: serverTimestamp(), activityAt: serverTimestamp(), statusAt: null, pinned: false, mergedInto: null, releaseId: null,
        images: p.image ? 1 : 0, editedAt: null, lastComment: null,
      });
      if (p.image) b.set(doc(collection(db, 'community_posts', ref.id, 'images')), { data: p.image, authorUid: m.uid, createdAt: serverTimestamp() });
      b.set(followRef(m.uid, ref.id), { uid: m.uid, postId: ref.id, createdAt: serverTimestamp() });
      await b.commit();
      return ref.id;
    },
    async editPost(id, title, body) {
      need();
      await updateDoc(P(id), { title, body, editedAt: serverTimestamp(), activityAt: serverTimestamp() });
    },
    async vote(post, on) {
      const m = need();
      const b = writeBatch(db);
      if (on) b.set(voteRef(m.uid, post.id), { uid: m.uid, postId: post.id, createdAt: serverTimestamp() });
      else b.delete(voteRef(m.uid, post.id));
      b.update(P(post.id), { votes: increment(on ? 1 : -1) });
      await b.commit();
    },
    async follow(postId, on) {
      const m = need();
      if (on) await setDoc(followRef(m.uid, postId), { uid: m.uid, postId, createdAt: serverTimestamp() });
      else await deleteDoc(followRef(m.uid, postId));
    },
    async comment(post, body, parent) {
      const m = need();
      const ref = doc(collection(db, 'community_posts', post.id, 'comments'));
      const b = writeBatch(db);
      b.set(ref, { authorUid: m.uid, authorName: m.name, authorAvatar: m.avatar, body, parentId: parent?.id ?? null, team: m.team, removed: false, createdAt: serverTimestamp() });
      b.update(P(post.id), { comments: increment(1), activityAt: serverTimestamp(), lastComment: ref.id });
      await b.commit();
      const snippet = body.length > 140 ? `${body.slice(0, 140)}…` : body;
      if (m.team) await notify([...(await followers(post.id).catch(() => [])), post.authorUid, parent?.authorUid ?? ''], { kind: 'team', postId: post.id, postTitle: post.title, text: snippet });
      else await notify([post.authorUid, parent?.authorUid ?? ''], { kind: 'reply', postId: post.id, postTitle: post.title, text: snippet }, ref.id);
    },
    async markRead(ids) {
      const m = need();
      const b = writeBatch(db);
      ids.forEach((id) => b.update(doc(db, 'community_members', m.uid, 'notifications', id), { read: true }));
      await b.commit();
    },

    watchAdmin(cb) {
      return onSnapshot(collection(db, 'community_admin'), (s) => {
        const out: Record<string, AdminDoc> = {};
        s.docs.forEach((d) => { const x = d.data(); out[d.id] = { stage: x.stage, assignee: x.assignee ?? null, updatedAt: at(x.updatedAt) }; });
        cb(out);
      }, () => cb({}));
    },
    watchNotes(postId, cb) {
      return onSnapshot(query(collection(db, 'community_admin', postId, 'notes'), orderBy('createdAt')),
        (s) => cb(s.docs.map((d) => { const x = data(d); return { id: d.id, text: x.text, authorName: x.authorName, createdAt: at(x.createdAt) }; })), () => cb([]));
    },
    async move(post, stage, text) {
      const m = needTeam();
      const status = STAGE_STATUS[stage];
      const b = writeBatch(db);
      b.set(doc(db, 'community_admin', post.id), { stage, updatedAt: serverTimestamp() }, { merge: true });
      if (status !== post.status) {
        b.update(P(post.id), { status, statusAt: serverTimestamp(), activityAt: serverTimestamp() });
        b.set(doc(collection(db, 'community_posts', post.id, 'updates')), { text: text || STATUS_LINE[status], authorName: m.name || 'Anti team', status, createdAt: serverTimestamp() });
      }
      await b.commit();
      if (status !== post.status) {
        await notify([...(await followers(post.id).catch(() => [])), post.authorUid],
          { kind: status === 'shipped' ? 'shipped' : 'status', postId: post.id, postTitle: post.title, text: text || STATUS_LINE[status] });
      }
    },
    async postUpdate(post, text) {
      const m = needTeam();
      const b = writeBatch(db);
      b.set(doc(collection(db, 'community_posts', post.id, 'updates')), { text, authorName: m.name || 'Anti team', status: null, createdAt: serverTimestamp() });
      b.update(P(post.id), { activityAt: serverTimestamp() });
      await b.commit();
      await notify([...(await followers(post.id).catch(() => [])), post.authorUid], { kind: 'team', postId: post.id, postTitle: post.title, text });
    },
    async addNote(postId, text) {
      const m = needTeam();
      await setDoc(doc(collection(db, 'community_admin', postId, 'notes')), { text, authorName: m.name || 'Anti team', createdAt: serverTimestamp() });
    },
    async patchPost(id, patch) {
      needTeam();
      await updateDoc(P(id), { ...patch });
    },
    async assign(postId, assignee) {
      needTeam();
      await setDoc(doc(db, 'community_admin', postId), { assignee, updatedAt: serverTimestamp() }, { merge: true });
    },
    async removeComment(postId, commentId) {
      needTeam();
      await updateDoc(doc(db, 'community_posts', postId, 'comments', commentId), { removed: true, body: '' });
    },
    async deletePost(id) {
      needTeam();
      const b = writeBatch(db);
      b.delete(P(id)); b.delete(doc(db, 'community_admin', id));
      await b.commit();
    },
    async saveRelease(r) {
      needTeam();
      const { id, ...rest } = r;
      await setDoc(id ? doc(db, 'community_releases', id) : doc(collection(db, 'community_releases')), rest);
    },
    async seed() {
      needTeam();
      const { posts: list, releases } = buildSeed();
      const T = (n: number) => Timestamp.fromMillis(n);
      for (const s of list) {
        const b = writeBatch(db);
        const p = s.post;
        b.set(P(s.id), { ...p, createdAt: T(p.createdAt), activityAt: T(p.activityAt), statusAt: p.statusAt ? T(p.statusAt) : null });
        b.set(doc(db, 'community_admin', s.id), { stage: s.stage, assignee: null, updatedAt: serverTimestamp() });
        s.comments.forEach(({ id, ...c }) => b.set(doc(db, 'community_posts', s.id, 'comments', id), { ...c, createdAt: T(c.createdAt) }));
        s.updates.forEach((u, i) => b.set(doc(db, 'community_posts', s.id, 'updates', `seed-${i}`), { ...u, createdAt: T(u.createdAt) }));
        await b.commit();
      }
      for (const { id, ...r } of releases) await setDoc(doc(db, 'community_releases', id), r);
    },
  };

  /** Rejects when the community can't be read (offline, or the rules aren't deployed yet). */
  const probe = () => Promise.race([
    getDocs(query(posts, limit(1))).then(() => undefined),
    new Promise<void>((_, rej) => setTimeout(() => rej(new Error('timeout')), 2500)),
  ]);
  return { backend, probe };
}
