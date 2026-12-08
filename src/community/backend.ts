import type { AdminDoc, Comment, Me, NewPost, Note, Notice, Post, PostPatch, Release, Stage, TeamMember, Update } from './types';

export type Unsub = () => void;
export interface Mine { votes: Set<string>; follows: Set<string> }

/** After signing in: whether they already have a community name, and one to suggest if not. */
export interface Entered { hasProfile: boolean; suggested: string }

/**
 * Everything the community pages do, behind one interface. `firestore.ts` is the real one; `local.ts` is a preview
 * that keeps its data in this browser, used only when the database isn't reachable or set up yet.
 */
export interface Backend {
  kind: 'firestore' | 'preview';
  onMe(cb: (me: Me | null) => void): Unsub;
  /** Quick join: a name and a color, no email. */
  join(name: string, avatar: number): Promise<void>;
  /** Email and password; `create` makes a new account. An anonymous member who creates one keeps their posts. */
  signIn(email: string, password: string, create: boolean): Promise<Entered>;
  google(): Promise<Entered>;
  signOut(): Promise<void>;
  setProfile(name: string, avatar: number): Promise<void>;

  watchPosts(cb: (posts: Post[]) => void): Unsub;
  watchPost(id: string, cb: (p: Post | null) => void): Unsub;
  watchComments(id: string, cb: (c: Comment[]) => void): Unsub;
  watchUpdates(id: string, cb: (u: Update[]) => void): Unsub;
  watchImages(id: string, cb: (srcs: string[]) => void): Unsub;
  watchMine(cb: (m: Mine) => void): Unsub;
  watchReleases(cb: (r: Release[]) => void): Unsub;
  watchNotices(cb: (n: Notice[]) => void): Unsub;
  watchTeam(cb: (t: TeamMember[]) => void): Unsub;

  createPost(p: NewPost): Promise<string>;
  editPost(id: string, title: string, body: string): Promise<void>;
  vote(post: Post, on: boolean): Promise<void>;
  follow(postId: string, on: boolean): Promise<void>;
  comment(post: Post, body: string, parent: Comment | null): Promise<void>;
  markRead(ids: string[]): Promise<void>;

  // the team
  watchAdmin(cb: (a: Record<string, AdminDoc>) => void): Unsub;
  watchNotes(postId: string, cb: (n: Note[]) => void): Unsub;
  move(post: Post, stage: Stage, text?: string): Promise<void>;
  postUpdate(post: Post, text: string): Promise<void>;
  addNote(postId: string, text: string): Promise<void>;
  patchPost(id: string, patch: PostPatch): Promise<void>;
  assign(postId: string, assignee: string | null): Promise<void>;
  removeComment(postId: string, commentId: string): Promise<void>;
  deletePost(id: string): Promise<void>;
  saveRelease(r: Release): Promise<void>;
  seed(): Promise<void>;
  /** Preview only: act as a team member, to try the board. */
  previewTeam?(on: boolean): void;
  /** Preview only: start over from the starter posts. */
  previewReset?(): void;
}

export const notTeam = () => new Error('Only the Anti team can do that.');
export const needMe = () => new Error('Join first.');

/** Shrinks a picked image to at most 1280px on its long side, as a JPEG data URL small enough to store with the post. */
export async function shrinkImage(file: File, max = 1280, quality = 0.82): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    let q = quality, out = c.toDataURL('image/jpeg', q);
    while (out.length > 850_000 && q > 0.4) { q -= 0.12; out = c.toDataURL('image/jpeg', q); }
    if (out.length > 850_000) throw new Error('That image is too big. Try a smaller screenshot.');
    return out;
  } finally { URL.revokeObjectURL(url); }
}
