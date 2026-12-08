// Starter posts, so the community doesn't open empty. The people are made up. Times are relative to when the seed is
// written, so it always reads as recent. The team adds these from the admin page (Firestore) and the preview loads
// them on its own; delete any of them from the board like any other post.
import type { Comment, Kind, Release, Stage, Status, Update } from './types';

const H = 3600e3, D = 24 * H;

export interface SeedPost {
  key: string; kind: Kind; title: string; body: string; author: [string, number]; votes: number; ago: number; status: Status; stage: Stage;
  pinned?: boolean; release?: string;
  updates?: [text: string, status: Status | null, ago: number][];
  comments?: [key: string, author: [string, number], body: string, ago: number, parent?: string, team?: boolean][];
}

const TEAM: [string, number] = ['Anti team', 7];

export const SEED_POSTS: SeedPost[] = [
  {
    key: 'welcome', kind: 'other', status: 'new', stage: 'inbox', pinned: true, author: TEAM, votes: 31, ago: 9 * D,
    title: 'Welcome to the Anti community',
    body: "This is where Anti gets shaped. Share ideas, tell us when something breaks, and vote on what you'd like next. We read everything, reply when we can, and post updates right on the ideas as they move along.\n\nA thoughtful comment counts as much as a vote. Be kind to each other.",
    comments: [['w1', ['Priya', 2], 'Love that the roadmap is public. Following a few already.', 8 * D]],
  },

  // ---------- Building (working / ready) ----------
  {
    key: 'iphone', kind: 'idea', status: 'working', stage: 'progress', author: TEAM, votes: 164, ago: 28 * D,
    title: 'Anti for iPhone companion app',
    body: 'A dedicated SwiftUI iPhone companion with the same spaces, pinned tabs, favorites, and customizable home bar — built to pair cleanly with Anti on your Mac.',
    updates: [
      ['Designing the spaces shell and home bar.', 'planned', 20 * D],
      ["We're actively building Anti for iPhone (SwiftUI, iOS 17+) alongside our 1.0 sync model.", 'working', 2 * D],
    ],
    comments: [
      ['ip1', ['Maya', 4], 'Having my Work and Personal spaces in my pocket is the main thing I miss from Arc Search.', 25 * D],
      ['ip2', TEAM, 'Spaces, favorites, and the home bar editor are all underway.', 2 * D, 'ip1', true],
    ],
  },
  {
    key: 'sync', kind: 'idea', status: 'working', stage: 'progress', author: ['Maya', 4], votes: 128, ago: 21 * D,
    title: 'Sync spaces, pinned tabs and favorites between Mac and iPhone',
    body: 'I use Anti on a work laptop and a Mac mini at home. Would love my spaces, pinned tabs and favorites to follow me between them and onto my phone.',
    updates: [
      ["We've been seeing a lot of requests for this.", 'looking', 18 * D],
      ['This is on our list for 1.0, together with the iPhone app.', 'planned', 12 * D],
      ["We've started working on this. Spaces, accounts and pinned tabs come first.", 'working', 3 * D],
    ],
    comments: [
      ['s1', ['Jonas', 3], 'Same setup here. Even just pinned tabs would be enough for me.', 20 * D],
      ['s2', ['Maya', 4], 'Agreed, pinned tabs are the big one.', 20 * D, 's1'],
      ['s3', TEAM, 'Accounts and member cards are live now; space and tab sync is next in line.', 3 * D, undefined, true],
      ['s4', ['Kenji', 8], 'Will it be end-to-end encrypted?', 2 * D],
      ['s5', TEAM, "That's the plan. We'll write up exactly what leaves your Mac before it ships.", 2 * D, 's4', true],
    ],
  },
  {
    key: 'findinpage', kind: 'idea', status: 'ready', stage: 'testing', author: ['Theo', 1], votes: 96, ago: 30 * D,
    title: 'Find in page with ⌘F',
    body: "I keep pressing ⌘F out of habit and nothing happens. It's the one thing that sends me back to my old browser.",
    updates: [
      ["We're working on it.", 'working', 14 * D],
      ["It's built and getting ready for the next release.", 'ready', 1 * D],
    ],
    comments: [
      ['f1', ['Ruth', 5], 'Please let it highlight every match on the page, not just the current one.', 13 * D],
      ['f2', TEAM, 'It does, and Return jumps to the next one.', 1 * D, 'f1', true],
    ],
  },
  {
    key: 'compact-bar', kind: 'improvement', status: 'working', stage: 'progress', author: ['Elena', 7], votes: 83, ago: 22 * D,
    title: 'Keep a clean floating URL pill when sidebar is collapsed',
    body: 'When I hide the sidebar with ⌘S to focus on writing or reading, having a subtle way to peek at the URL without bringing the full bar back would be great.',
    updates: [
      ["We've heard lots of feedback on this.", 'looking', 16 * D],
      ["We're working on a sleeker compact chrome option when the sidebar is tucked away.", 'working', 2 * D],
    ],
    comments: [
      ['cb1', ['Noah', 0], 'Hovering the top edge or pressing ⌘L to reveal it is ideal.', 20 * D],
      ['cb2', ['Elena', 7], 'Exactly! Clean canvas until you need the address bar.', 19 * D, 'cb1'],
    ],
  },

  // ---------- On Our List (looking / planned) ----------
  {
    key: 'extensions', kind: 'idea', status: 'looking', stage: 'reviewing', author: ['Sam', 9], votes: 152, ago: 26 * D,
    title: 'Chrome extensions, even just a few',
    body: "I don't need everything. A password manager and a dictionary would cover it for me.",
    updates: [["We're looking into it. This is a big one, so we're figuring out which extensions would matter most first.", 'looking', 6 * D]],
    comments: [
      ['e1', ['Lena', 0], '1Password is the only one I really miss.', 25 * D],
      ['e2', ['Jonas', 3], 'Dark Reader for me.', 24 * D],
      ['e3', ['Sam', 9], 'If you need testers for this, count me in.', 6 * D],
    ],
  },
  {
    key: 'zoom', kind: 'idea', status: 'planned', stage: 'planned', author: ['Devon', 6], votes: 71, ago: 15 * D,
    title: 'Per-site page zoom controls (⌘+ / ⌘- / ⌘0)',
    body: 'Some documentation sites have tiny text while dashboards are huge. Remembering zoom level per domain would make reading much easier.',
    updates: [['Planned before 1.0 so every site remembers your preferred zoom.', 'planned', 5 * D]],
    comments: [
      ['zm1', ['Mina', 5], 'Yes please, per-domain zoom memory is essential on external monitors.', 14 * D],
    ],
  },
  {
    key: 'shortcuts', kind: 'idea', status: 'looking', stage: 'reviewing', author: ['Owen', 11], votes: 67, ago: 19 * D,
    title: 'Customize keyboard shortcuts in Settings',
    body: 'I use Vimium-style or Raycast bindings everywhere else and would love to remap sidebar toggle and split view shortcuts without conflicting with Figma or VS Code web.',
    updates: [["We're looking into how to present custom shortcuts cleanly without cluttering Settings.", 'looking', 9 * D]],
    comments: [
      ['sc1', ['Claire', 1], 'Remapping ⌘S / sidebar toggle is huge for web apps that intercept ⌘S.', 18 * D],
      ['sc2', TEAM, 'Good call on web apps eating ⌘S — noting that as we look at shortcut overrides.', 9 * D, 'sc1', true],
    ],
  },
  {
    key: 'save-passwords', kind: 'improvement', status: 'planned', stage: 'planned', author: ['Tariq', 2], votes: 46, ago: 13 * D,
    title: 'Offer to save new passwords as you sign in',
    body: 'Importing passwords from Chrome and Arc works great, and autofill is super clean. Prompting to save newly created logins into the encrypted vault would complete it.',
    updates: [['On our list for the next beta cycle before 1.0.', 'planned', 4 * D]],
  },
  {
    key: 'reader', kind: 'idea', status: 'planned', stage: 'planned', author: ['Mina', 5], votes: 38, ago: 12 * D,
    title: 'Quiet Reader Mode for long articles',
    body: 'A clean typography view (serif/sans choice, warm paper background, no sidebars or popups) with a single shortcut would fit Anti’s calm feel really well.',
    updates: [['On our list. Fits the direction of Anti nicely.', 'planned', 6 * D]],
    comments: [
      ['rd1', ['Tariq', 2], 'Bonus points if it respects the current space theme accent.', 10 * D],
    ],
  },
  {
    key: 'pinnedorder', kind: 'bug', status: 'looking', stage: 'reviewing', author: ['Lena', 0], votes: 23, ago: 4 * D,
    title: 'Pinned tabs sometimes change order after a restart',
    body: 'Every few days my pinned tabs come back in a different order after I quit and reopen Anti. It happens in my Work space mostly.',
    updates: [["We're looking into it. Thanks for the details, we can reproduce it on one of our Macs.", 'looking', 2 * D]],
    comments: [['p1', ['Kenji', 8], 'Seeing this too, also after a restart. I have about 15 pinned tabs.', 3 * D]],
  },
  {
    key: 'divider', kind: 'bug', status: 'planned', stage: 'planned', author: ['Kenji', 8], votes: 17, ago: 11 * D,
    title: 'Split view divider jumps when I resize the window',
    body: 'If I make the window narrower, the divider snaps back to the middle instead of keeping my sizes.',
    updates: [["This is on our list. We know what's causing it.", 'planned', 5 * D]],
  },

  // ---------- Released (shipped — real features already built in Anti) ----------
  {
    key: 'pip', kind: 'improvement', status: 'shipped', stage: 'completed', author: ['Nadia', 10], votes: 78, ago: 29 * D, release: 'r020',
    title: 'Automatic Mini Player (PiP) when switching tabs during a video',
    body: 'When I have a lecture or video playing and jump to another tab to take notes, popping the video out automatically saves clicks every time.',
    updates: [['Shipped! Switching away from a playing video automatically opens Mini Player.', 'shipped', 7 * D]],
    comments: [
      ['pip1', ['Devon', 6], 'Love that it pops right back into the tab when I return.', 6 * D],
    ],
  },
  {
    key: 'quick-search', kind: 'idea', status: 'shipped', stage: 'completed', author: ['Noah', 0], votes: 64, ago: 33 * D, release: 'r020',
    title: 'Site search shortcuts in the command bar (yt, gh, etc.)',
    body: 'Typing a short keyword in ⌘T to search YouTube, GitHub, or docs directly without opening the homepage first.',
    updates: [['Shipped in 0.2.0! Quick Search triggers automatically from the command bar.', 'shipped', 8 * D]],
  },
  {
    key: 'profiles-switch', kind: 'improvement', status: 'shipped', stage: 'completed', author: ['Claire', 1], votes: 49, ago: 35 * D, release: 'r020',
    title: 'Two-finger trackpad swipe & haptics between Spaces',
    body: 'Swiping sideways across the sidebar feels super responsive, and subtle haptic feedback when crossing into the next space makes it tactile.',
    updates: [['Shipped in 0.2.0 with native Mac trackpad haptics!', 'shipped', 8 * D]],
    comments: [
      ['ps1', ['Owen', 11], 'The little tick on my trackpad feels so good.', 7 * D],
    ],
  },
  {
    key: 'audio', kind: 'improvement', status: 'shipped', stage: 'completed', author: ['Ruth', 5], votes: 41, ago: 40 * D, release: 'r020',
    title: 'Show which tab is playing sound & quick mute pill',
    body: 'With a lot of tabs open I can never tell where the music is coming from.',
    updates: [
      ['On our list.', 'planned', 34 * D],
      ['Shipped! Playing tabs show a speaker indicator plus an expandable audio pill in the top bar.', 'shipped', 8 * D],
    ],
    comments: [['a1', ['Theo', 1], 'Works great, thank you!', 7 * D]],
  },
  {
    key: 'ai-sort', kind: 'idea', status: 'shipped', stage: 'completed', author: ['Priya', 2], votes: 36, ago: 38 * D, release: 'r020',
    title: 'Optional AI tab sorting into folders & groups',
    body: 'At the end of the day my Today list gets messy — would love an opt-in button to tidy loose tabs into folders.',
    updates: [['Shipped as an opt-in setting ("Sort into Folders" / "Sort into Groups"). Off by default.', 'shipped', 9 * D]],
  },
  {
    key: 'history-passwords', kind: 'improvement', status: 'shipped', stage: 'completed', author: ['Kenji', 8], votes: 52, ago: 44 * D, release: 'r010',
    title: 'Keychain-encrypted password vault, autofill & Touch ID copy',
    body: 'Keep imported passwords encrypted on-device with macOS Keychain and require Touch ID before copying.',
    updates: [['Shipped! Encrypted locally with Keychain + Touch ID prompt on copy.', 'shipped', 44 * D]],
  },

  // ---------- Fresh / Declined in feed ----------
  {
    key: 'arc', kind: 'other', status: 'new', stage: 'inbox', author: ['Priya', 2], votes: 12, ago: 1 * D,
    title: 'Moved over from Arc this week, a few thoughts',
    body: "The import brought everything over, which I didn't expect. Spaces feel right. Today folders + color tinting work great, and I'd love a way to see all my spaces at once.",
    comments: [['r1', ['Maya', 4], 'Seeing all spaces at once would be great. Maybe in the command bar?', 20 * H], ['r2', ['Priya', 2], 'Oh, that would work.', 18 * H, 'r1']],
  },
  {
    key: 'favicons', kind: 'bug', status: 'new', stage: 'inbox', author: ['Tariq', 2], votes: 14, ago: 18 * H,
    title: 'Custom localhost dev icons flicker between reloads',
    body: 'When running two local Vite servers on different ports, the sidebar tab icons sometimes swap briefly on hot reload before settling.',
    comments: [
      ['fv1', ['Devon', 6], 'I noticed this on localhost:3000 and :5173 too.', 14 * H],
    ],
  },
  {
    key: 'windows', kind: 'idea', status: 'declined', stage: 'declined', author: ['Jonas', 3], votes: 9, ago: 16 * D,
    title: 'A Windows version',
    body: 'I switch between a Mac and a Windows PC for work. Would love Anti on both.',
    updates: [["We've decided not to do this for now. Anti is a Mac app, and we'd rather make it really good there first. Thank you for sharing it.", 'declined', 10 * D]],
  },
];

export const SEED_VERSION = 4;

export const SEED_RELEASES: (Omit<Release, 'postIds'> & { postKeys: string[] })[] = [
  {
    id: 'r020',
    version: '0.2.0',
    stage: 'Beta',
    title: 'Beta — Media controls, Quick Search & Accounts',
    date: '',
    body: 'Finer control over tabs playing sound, automatic Mini Player, instant site shortcuts in ⌘T, and cleaner link sharing.',
    highlights: [
      'Audio control pill',
      'Auto Mini Player',
      'Quick Search (⌘T)',
      'Clean links on copy',
      'Trackpad haptics',
      'AI tab sorting',
    ],
    story: [
      'Beta focuses on the small moments that interrupt your flow dozens of times a day. When a tab starts playing audio somewhere in another space, you should never have to hunt through twenty favicons to mute it — so tabs making sound now carry a clickable speaker icon, paired with a quiet top-bar audio pill that expands on hover without nudging your URL bar.',
      'Video behaves the same way. Switch away from a lecture, stream, or call and Anti pops the video straight into a floating Mini Player, then tucks it cleanly back into the tab the moment you return. Over in the command bar, Quick Search lets you jump straight into site searches like YouTube or GitHub by typing short keywords like yt or gh.',
      'We also brought over the Mac-native polish we wanted from day one: light trackpad haptics when swiping between spaces or snapping split dividers, automatic removal of utm, fbclid, and gclid tracking parameters whenever you copy a link, optional opt-in AI sorting for messy Today lists, and Anti accounts with member cards in Settings.',
    ],
    added: [
      'A speaker on tabs that are playing sound and an expandable audio control pill in the top bar.',
      'Automatic Mini Player (Picture-in-Picture) when switching away from a playing video.',
      'Quick Search shortcuts in the command bar (yt, gh, and custom site templates).',
      'Optional AI tab sorting into folders or groups in Settings.',
      'Welcome importer for Arc, Chrome, Brave, Edge, and Safari.',
      'Accounts, for the member card in Settings.',
    ],
    improved: [
      'Copied links automatically strip tracking parameters (utm, fbclid, gclid, and others).',
      'Trackpad space switching now includes subtle native Mac haptics.',
    ],
    fixed: [],
    postKeys: ['pip', 'quick-search', 'profiles-switch', 'audio', 'ai-sort'],
  },
  {
    id: 'r010',
    version: '0.1.0',
    stage: 'Alpha',
    title: 'Alpha — Spaces, Split View & Built-in Privacy',
    date: '',
    body: 'Where Anti began: a calm, open-source sidebar browser for Mac with isolated spaces, 4-pane split view, and encrypted passwords.',
    highlights: [
      'Sidebar & Today',
      'Isolated Spaces',
      '4-pane Split View',
      'Native Ad Blocker',
      'Keychain Passwords',
      'Import from Arc',
    ],
    story: [
      'Alpha is the foundation of Anti — built around a simple bet that a browser should feel calm, fast, and entirely yours. Tabs live in a resizable vertical sidebar organized into Favorites, pinned folders, and Today tabs that auto-archive once you are done with them, leaving the web page itself completely unobstructed.',
      'Every space keeps its own theme, accent color, favorites, and optional isolated cookie profile so work and personal browsing never bleed into one another. Dragging any tab onto an edge splits up to four panes side-by-side or stacked, while pressing ⌘S hides the chrome in a single synchronized resize so pages never stutter mid-animation.',
      'Privacy and speed shipped out of the box from the very first build: native ad and tracker blocking powered by EasyList, EasyPrivacy, and uBlock Origin filters with a one-click per-site shield; a local password vault encrypted with your macOS Keychain and Touch ID; and one-click importing so your spaces, bookmarks, and logins arrive intact.',
    ],
    added: [
      'Tabs in a sidebar, with nested folders, colors, Favorites, and Today.',
      'Spaces, each with its own theme and isolated browser profile.',
      'Split view for up to four resizable panes.',
      'Built-in ad and tracker blocking with per-site shield toggle.',
      'Keychain-encrypted password vault, autofill, and Touch ID copy.',
      'Import from Arc, Chrome, Brave, Edge, and Safari.',
    ],
    improved: [],
    fixed: [],
    postKeys: ['history-passwords'],
  },
];
export const RELEASE_AGO: Record<string, number> = { r020: 8 * D, r010: 45 * D };

export const dateOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** The seed, laid out with concrete times and ids, for either backend to write. */
export function buildSeed(now = Date.now()) {
  const posts = SEED_POSTS.map((s) => {
    const updates: Omit<Update, 'id'>[] = (s.updates ?? []).map(([text, status, ago]) => ({ text, status, authorName: TEAM[0], createdAt: now - ago }));
    const comments: Comment[] = (s.comments ?? []).map(([key, [name, av], body, ago, parent, team]) => ({
      id: `${s.key}-${key}`, authorUid: team ? 'team' : `seed-${slug(name)}`, authorName: name, authorAvatar: av, body,
      parentId: parent ? `${s.key}-${parent}` : null, team: !!team, removed: false, createdAt: now - ago,
    }));
    const last = Math.max(now - s.ago, ...updates.map((u) => u.createdAt), ...comments.map((c) => c.createdAt));
    const statusAt = updates.filter((u) => u.status).map((u) => u.createdAt).pop() ?? null;
    return {
      id: s.key, stage: s.stage, updates, comments,
      post: {
        kind: s.kind, title: s.title, body: s.body, authorUid: s.author === TEAM ? 'team' : `seed-${slug(s.author[0])}`, authorName: s.author[0], authorAvatar: s.author[1],
        status: s.status, votes: s.votes, comments: comments.length, createdAt: now - s.ago, activityAt: last, statusAt, pinned: !!s.pinned,
        mergedInto: null, releaseId: s.release ?? null, images: 0, editedAt: null, lastComment: comments[comments.length - 1]?.id ?? null,
      },
    };
  });
  const releases: Release[] = SEED_RELEASES.map(({ postKeys, ...r }) => ({ ...r, date: dateOf(now - RELEASE_AGO[r.id]), postIds: postKeys }));
  return { posts, releases };
}
