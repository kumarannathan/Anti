// The community's data, as the pages see it. Times are epoch ms (Firestore timestamps are converted on the way in).

export type Kind = 'idea' | 'bug' | 'improvement' | 'other';
/** What the public sees. */
export type Status = 'new' | 'looking' | 'planned' | 'working' | 'ready' | 'shipped' | 'declined';
/** The team's own columns on the board; each one shows the public a friendlier status. */
export type Stage = 'inbox' | 'reviewing' | 'planned' | 'progress' | 'testing' | 'completed' | 'declined';

export const KINDS: Kind[] = ['idea', 'bug', 'improvement', 'other'];
export const KIND_LABEL: Record<Kind, string> = { idea: 'Idea', bug: 'Something broken', improvement: 'Improvement', other: 'Feedback' };
export const KIND_LONG: Record<Kind, string> = { idea: 'An idea', bug: "Something isn't working", improvement: 'An improvement', other: 'Other feedback' };

export const STATUS_LABEL: Record<Status, string> = {
  new: 'New', looking: "We're looking into it", planned: 'On our list', working: "We're working on it",
  ready: 'Getting ready', shipped: 'Shipped', declined: 'Not planned',
};

export const STAGES: Stage[] = ['inbox', 'reviewing', 'planned', 'progress', 'testing', 'completed', 'declined'];
export const STAGE_LABEL: Record<Stage, string> = {
  inbox: 'Inbox', reviewing: 'Reviewing', planned: 'Planned', progress: 'In progress', testing: 'Testing', completed: 'Completed', declined: 'Not planned',
};
export const STAGE_STATUS: Record<Stage, Status> = {
  inbox: 'new', reviewing: 'looking', planned: 'planned', progress: 'working', testing: 'ready', completed: 'shipped', declined: 'declined',
};
export const STATUS_STAGE: Record<Status, Stage> = {
  new: 'inbox', looking: 'reviewing', planned: 'planned', working: 'progress', ready: 'testing', shipped: 'completed', declined: 'declined',
};
/** What the team's update says by default when a card moves. */
export const STATUS_LINE: Record<Status, string> = {
  new: 'Back with the team for another look.',
  looking: "We've heard you, and we're looking into it.",
  planned: "This is on our list. We're planning how to approach it.",
  working: "We've started working on this.",
  ready: "It's built and getting ready for a release.",
  shipped: "This is now available in the latest version!",
  declined: "We've decided not to do this for now. Thank you for sharing it.",
};

export interface Post {
  id: string;
  kind: Kind;
  title: string;
  body: string;
  authorUid: string;
  authorName: string;
  authorAvatar: number;
  status: Status;
  votes: number;
  comments: number;
  createdAt: number;
  activityAt: number;
  statusAt: number | null;
  pinned: boolean;
  mergedInto: string | null;
  releaseId: string | null;
  images: number;
  editedAt: number | null;
  lastComment: string | null;
}

export interface Comment {
  id: string;
  authorUid: string;
  authorName: string;
  authorAvatar: number;
  body: string;
  parentId: string | null;
  team: boolean;
  removed: boolean;
  createdAt: number;
}

/** A public note from the team on a post. A status change is an update with `status` set (the post's history). */
export interface Update { id: string; text: string; authorName: string; status: Status | null; createdAt: number }

export interface Release {
  id: string;
  version: string;
  stage?: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  body: string;
  highlights?: string[];
  story?: string[];
  added: string[];
  improved: string[];
  fixed: string[];
  postIds: string[];
}

export interface AdminDoc { stage: Stage; assignee: string | null; updatedAt: number }
export interface Note { id: string; text: string; authorName: string; createdAt: number }
export interface Notice {
  id: string; kind: 'reply' | 'followed' | 'team' | 'status' | 'shipped';
  postId: string; postTitle: string; fromName: string; text: string; read: boolean; createdAt: number;
}
export interface TeamMember { uid: string; name: string }

export interface Me {
  uid: string;
  name: string;
  avatar: number;
  team: boolean;
  anonymous: boolean;
  email: string | null;
  /** False until they've picked a name (a signed-in Anti account without a community profile yet). */
  hasProfile: boolean;
}

export interface NewPost { kind: Kind; title: string; body: string; image?: string | null }
export type PostPatch = Partial<Pick<Post, 'title' | 'body' | 'pinned' | 'mergedInto' | 'releaseId' | 'kind'>>;

/** Avatar colors: the sidebar theme accents. */
export const AVATARS = ['#8e8ef0', '#c58af0', '#38bdf8', '#22c55e', '#f59e0b', '#ec4899', '#f97316', '#6a5cff', '#60a5fa', '#b0703c', '#2d6cdf', '#0f9d68'];
