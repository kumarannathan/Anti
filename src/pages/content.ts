export type InfoCategory = 'compare' | 'guides' | 'legal';

export interface InfoSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface InfoPage {
  slug: string;
  navLabel: string;
  eyebrow: string;
  title: string;
  lede: string;
  comparison?: {
    rival: string;
    rows: [topic: string, anti: string, other: string][];
  };
  sections: InfoSection[];
  cta?: boolean;
}

export const COMPARE_PAGES: InfoPage[] = [
  {
    slug: 'chrome',
    navLabel: 'Anti vs Chrome',
    eyebrow: 'Compare',
    title: 'Anti vs Google Chrome',
    lede: 'The same Chromium site compatibility, without horizontal tab clutter, Google account sync, or ad tracking.',
    comparison: {
      rival: 'Chrome',
      rows: [
        ['Tab layout', 'Vertical sidebar with Spaces & Today', 'Horizontal top tab strip'],
        ['Ad & tracker blocking', 'Built in (EasyList, EasyPrivacy, uBlock)', 'Requires extensions'],
        ['Link copy hygiene', 'Strips utm, fbclid, gclid automatically', 'Copies raw tracking URLs'],
        ['Password storage', 'Local macOS Keychain + Touch ID copy', 'Synced to Google account by default'],
        ['Split view', 'Up to 4 nestable panes in one window', 'Single tab per window'],
      ],
    },
    sections: [
      {
        heading: 'Built on the same web engine',
        paragraphs: [
          'Anti runs on Chromium (Electron 35), so web apps like Figma, Linear, Notion, and Google Docs behave identically to Chrome.',
          'When you first open Anti, you can import your Chrome bookmarks, profiles, settings, and passwords in under a minute.',
        ],
      },
      {
        heading: 'Built to stay out of your way',
        paragraphs: [
          'Instead of dozens of tiny favicon tabs piling up across the top bar, Anti organizes your day into Spaces with pinned folders and a Today section that automatically archives stale tabs.',
        ],
      },
    ],
    cta: true,
  },
  {
    slug: 'brave',
    navLabel: 'Anti vs Brave',
    eyebrow: 'Compare',
    title: 'Anti vs Brave',
    lede: 'Both block ads and trackers out of the box—Anti pairs that privacy baseline with a spatial Mac sidebar and zero bundled extras.',
    comparison: {
      rival: 'Brave',
      rows: [
        ['Ad & tracker blocking', 'Built in with per-site shield', 'Built-in Shields'],
        ['Bundled crypto / rewards', 'None', 'Brave Wallet, Rewards & BAT'],
        ['Workspace model', 'Themed Spaces with isolated profiles', 'Traditional tab bar & windows'],
        ['Split view', 'Up to 4 resizable panes', 'Two-pane split preview'],
        ['Platform focus', 'Native Mac UX & trackpad haptics', 'Cross-platform desktop & mobile'],
      ],
    },
    sections: [
      {
        heading: 'Privacy without the bloat',
        paragraphs: [
          'Anti uses EasyList, EasyPrivacy, Peter Lowe’s list, and uBlock Origin filters natively—no crypto wallet, rewards prompts, or news feed.',
          'Importing from Brave brings over your bookmarks, passwords, and profiles cleanly so you can test Anti without leaving anything behind.',
        ],
      },
    ],
    cta: true,
  },
  {
    slug: 'edge',
    navLabel: 'Anti vs Edge',
    eyebrow: 'Compare',
    title: 'Anti vs Microsoft Edge',
    lede: 'Chromium speed and compatibility without Copilot sidebars, shopping popups, or telemetry.',
    comparison: {
      rival: 'Edge',
      rows: [
        ['Telemetry & account prompts', 'No browser telemetry or forced sign-in', 'Microsoft account & diagnostics'],
        ['Sidebar & workspaces', 'Spaces with custom themes & Today', 'Vertical tabs & Workspaces'],
        ['Mac native touches', 'Trackpad haptics, Keychain & Touch ID', 'Cross-platform UI'],
        ['License', 'Open source (MIT)', 'Proprietary'],
      ],
    },
    sections: [
      {
        heading: 'Focused on Mac simplicity',
        paragraphs: [
          'Edge packs in shopping coupons, sidebars, and AI panes. Anti strips away everything except the browser chrome you need to organize your tabs, split your window, and focus.',
        ],
      },
    ],
    cta: true,
  },
  {
    slug: 'arc',
    navLabel: 'Anti vs Arc',
    eyebrow: 'Compare',
    title: 'Anti vs Arc',
    lede: 'The calm sidebar habits you love—Spaces, Favorites, Today, ⌘T, ⌘S, and split view—made open source and lightweight.',
    comparison: {
      rival: 'Arc',
      rows: [
        ['Core layout', 'Sidebar with Spaces, Folders & Today', 'Sidebar with Spaces, Folders & Today'],
        ['Extras', 'None—focused purely on browsing', 'Boosts, Easels, Arc Max AI'],
        ['Codebase & license', 'Open source (MIT)', 'Closed source (maintenance mode)'],
        ['Arc import', 'Imports spaces, colors, folders & Today tabs', 'Native'],
      ],
    },
    sections: [
      {
        heading: 'What comes over from Arc',
        paragraphs: [
          'Anti imports your Arc Spaces (complete with their names, icons, and colors), pinned folders, Favorites, Today tabs, bookmarks, profiles, and passwords.',
          'Shortcuts like ⌘T, ⌘S to toggle the sidebar, and two-finger trackpad swiping between spaces carry straight over.',
        ],
      },
      {
        heading: 'What we intentionally left out',
        paragraphs: [
          'Anti is not affiliated with The Browser Company. We intentionally omit Boosts, Easels, and noisy AI overlays so Anti stays small, open, and focused on navigation.',
        ],
      },
    ],
    cta: true,
  },
  {
    slug: 'safari',
    navLabel: 'Anti vs Safari',
    eyebrow: 'Compare',
    title: 'Anti vs Safari',
    lede: 'Mac-first polish paired with Chromium web compatibility, Spaces, and multi-pane split view.',
    comparison: {
      rival: 'Safari',
      rows: [
        ['Web engine', 'Chromium (Electron 35)', 'WebKit'],
        ['Tab organization', 'Spaces, nested Today folders, Favorites', 'Tab Groups & compact tabs'],
        ['Split view', 'Up to 4 panes inside one window', 'Separate macOS Split View windows'],
        ['Ad blocking', 'Built-in filter lists out of the box', 'Requires Content Blocker apps'],
        ['Passwords', 'Keychain-encrypted local vault + Touch ID', 'iCloud Passwords'],
      ],
    },
    sections: [
      {
        heading: 'Built for macOS workflows',
        paragraphs: [
          'Anti brings Safari-grade Keychain security and Touch ID password copying to Chromium, adding native Mac trackpad haptics and spatial Spaces.',
        ],
      },
    ],
    cta: true,
  },
  {
    slug: 'dia',
    navLabel: 'Anti vs Dia',
    eyebrow: 'Compare',
    title: 'Anti vs Dia',
    lede: 'A quiet, deterministic browser where tabs and spaces stay front and center—not an AI agent shell.',
    comparison: {
      rival: 'Dia',
      rows: [
        ['Design center', 'Spatial sidebar, Spaces & split panes', 'AI-first chat & skills interface'],
        ['AI dependency', 'Optional local tab sorting (off by default)', 'Built around AI workflows'],
        ['Open source', 'Yes (MIT)', 'No'],
        ['Privacy', 'Local-first storage & native ad blocking', 'Cloud AI interactions'],
      ],
    },
    sections: [
      {
        heading: 'A browser, not a chatbot',
        paragraphs: [
          'Dia reimagines browsing around an AI assistant. Anti keeps browsing direct and human: fast keyboard navigation, visual spaces, and clean page rendering without an assistant watching every tab.',
        ],
      },
    ],
    cta: true,
  },
  {
    slug: 'zen',
    navLabel: 'Anti vs Zen',
    eyebrow: 'Compare',
    title: 'Anti vs Zen Browser',
    lede: 'Two open-source sidebar browsers with different engines: Chromium compatibility and Mac polish vs Firefox customization.',
    comparison: {
      rival: 'Zen',
      rows: [
        ['Engine', 'Chromium', 'Gecko (Firefox)'],
        ['Mac native touches', 'Trackpad haptics, Keychain & Touch ID', 'Cross-platform Firefox base'],
        ['Spaces & themes', '12 curated themes + automatic contrast', 'Workspaces & userChrome/mods'],
        ['Ad blocking', 'Built-in EasyList + uBlock filters', 'Install uBlock Origin extension'],
      ],
    },
    sections: [
      {
        heading: 'Zero setup required',
        paragraphs: [
          'Zen shines if you love Firefox and deep CSS tweaking. Anti gives you Chromium site compatibility, built-in ad blocking, Mac trackpad haptics, and curated space themes ready on first launch.',
        ],
      },
    ],
    cta: true,
  },
  {
    slug: 'vivaldi',
    navLabel: 'Anti vs Vivaldi',
    eyebrow: 'Compare',
    title: 'Anti vs Vivaldi',
    lede: 'Restrained, opinionated calm vs endless settings, mail clients, and toolbars.',
    comparison: {
      rival: 'Vivaldi',
      rows: [
        ['Philosophy', 'Minimal, calm defaults', 'Maximum configurability'],
        ['Bundled apps', 'Browser only', 'Mail, Calendar, Feeds, Notes'],
        ['Workspace UX', 'Two-finger swipeable themed Spaces', 'Workspaces & tab stacks'],
        ['Open source', 'MIT open source', 'Source-available UI on Chromium'],
      ],
    },
    sections: [
      {
        heading: 'Calm over kitchen-sink',
        paragraphs: [
          'Vivaldi includes a mail client, calendar, feed reader, and hundreds of preferences. Anti stays intentionally small so every feature—spaces, split view, command bar, and ad blocking—feels cohesive.',
        ],
      },
    ],
    cta: true,
  },
];

export const GUIDE_PAGES: InfoPage[] = [
  {
    slug: 'private-browser',
    navLabel: 'Private browser',
    eyebrow: 'Guide',
    title: 'A calmer, private browser for Mac',
    lede: 'How Anti blocks ads and trackers, strips tracking parameters from links, and keeps your browsing data on your Mac.',
    sections: [
      {
        heading: 'Ads and trackers stopped before they load',
        paragraphs: [
          'Anti ships with @ghostery/adblocker-electron configured with EasyList, EasyPrivacy, Peter Lowe’s list, and uBlock Origin filters out of the box. You can toggle protection per site from the shield icon in the top bar.',
        ],
      },
      {
        heading: 'Clean links every time you copy',
        paragraphs: [
          'Pressing ⌘⇧C removes campaign and click-tracking parameters like utm_source, fbclid, gclid, and si automatically before placing the clean URL on your clipboard.',
        ],
      },
      {
        heading: 'Local-first storage & Keychain encryption',
        paragraphs: [
          'Your spaces, history, and tabs live locally in Application Support. Saved passwords are encrypted with a key managed by the macOS Keychain and require Touch ID when copying.',
        ],
      },
    ],
    cta: true,
  },
  {
    slug: 'browser-with-spaces',
    navLabel: 'Browser with spaces',
    eyebrow: 'Guide',
    title: 'Organize your day with Spaces',
    lede: 'Separate work, research, and personal browsing into distinct spaces with their own colors, favorites, and cookie profiles.',
    sections: [
      {
        heading: 'Each space has its own room',
        paragraphs: [
          'A Space in Anti isn’t just a folder—it has its own sidebar theme, favorite app tiles at the top, pinned folders, Today tabs, and an optional isolated browser profile so work logins never mix with personal accounts.',
        ],
      },
      {
        heading: 'Move effortlessly between contexts',
        paragraphs: [
          'Swipe sideways with two fingers on your trackpad to slide smoothly between Spaces with tactile Mac haptic feedback, or press ⌘T to search across open tabs in every space at once.',
        ],
      },
    ],
    cta: true,
  },
  {
    slug: 'chrome-alternative',
    navLabel: 'Chrome alternative',
    eyebrow: 'Guide',
    title: 'Switching from Chrome to Anti',
    lede: 'Keep the Chromium speed and site compatibility while leaving tab clutter and tracking behind.',
    sections: [
      {
        heading: 'Bring your setup in one minute',
        paragraphs: [
          'Anti’s welcome importer brings over your Chrome bookmarks, profiles, homepage, search engine, and passwords locally on your Mac—leaving Chrome completely untouched.',
        ],
      },
      {
        heading: 'What changes for the better',
        paragraphs: [
          'Horizontal tabs move into a clean sidebar grouped by Space. Ads and trackers are blocked automatically without hunting for extensions, and Split View lets you view up to four pages side-by-side.',
        ],
      },
    ],
    cta: true,
  },
  {
    slug: 'arc-alternative',
    navLabel: 'Arc alternative',
    eyebrow: 'Guide',
    title: 'An open-source Arc alternative for Mac',
    lede: 'All of Arc’s beloved spatial navigation—Spaces, Today folders, ⌘S, ⌘T, and Split View—kept fast, simple, and open source.',
    sections: [
      {
        heading: 'First-class Arc migration',
        paragraphs: [
          'When you import from Arc, Anti preserves your Space names, colors, icons, Favorites, nested pinned folders, and Today tabs so you feel right at home immediately.',
        ],
      },
      {
        heading: 'Focused purely on browsing',
        paragraphs: [
          'Anti omits Boosts, Easels, and crowded overlays, giving you a clean MIT-licensed Mac browser built to stay fast and maintainable.',
        ],
      },
    ],
    cta: true,
  },
];

export const LEGAL_PAGES: InfoPage[] = [
  {
    slug: 'privacy',
    navLabel: 'Privacy policy',
    eyebrow: 'Legal',
    title: 'Privacy Policy',
    lede: 'How the Anti browser app and this website handle your information—written plainly.',
    sections: [
      {
        heading: 'The Anti Mac browser',
        paragraphs: [
          'Anti stores your spaces, tabs, history, and encrypted passwords locally on your Mac. The browser contains no analytics, crash reporting, or telemetry beacons.',
          'Optional features you explicitly turn on—such as creating an Anti account or enabling AI tab sorting with your own API key—send only the requests needed to run those features.',
        ],
      },
      {
        heading: 'This website, waitlist, and community',
        paragraphs: [
          'When you join the beta waitlist, we store your email address, optional name, responses, referral code, and initial acquisition attribution (such as UTM parameters and referring site) in Firebase Cloud Firestore solely to send your beta invite and understand how people find Anti.',
          'Waitlist analytics track aggregate funnel counts without personal email addresses or names. Community posts, comments, and votes you submit are displayed publicly under the display name you choose.',
          'You can request deletion of your waitlist record or account anytime via our security & privacy contact channels.',
        ],
      },
    ],
  },
  {
    slug: 'terms',
    navLabel: 'Terms of use',
    eyebrow: 'Legal',
    title: 'Terms of Use',
    lede: 'Simple ground rules for using Anti, the website, and the community.',
    sections: [
      {
        heading: 'Software license',
        paragraphs: [
          'Anti is open-source software released under the MIT License. You are free to inspect, build, and modify the source code under the terms of that license.',
          'Beta builds are provided "as is" while Anti is in active pre-1.0 development.',
        ],
      },
      {
        heading: 'Community participation',
        paragraphs: [
          'Be respectful to other contributors and members. Do not post spam, impersonate the Anti team, or upload malicious content. We reserve the right to moderate or remove posts and comments that abuse the space.',
        ],
      },
    ],
  },
  {
    slug: 'notice',
    navLabel: 'Legal notice',
    eyebrow: 'Legal',
    title: 'Legal Notice',
    lede: 'Project information, open-source licensing, and third-party attributions.',
    sections: [
      {
        heading: 'Open source & attributions',
        paragraphs: [
          'Anti is an independent open-source software project licensed under the MIT License.',
          'Anti is built on Electron and Chromium, and integrates open-source filter lists including EasyList, EasyPrivacy, Peter Lowe’s list, and uBlock Origin filters via @ghostery/adblocker-electron.',
        ],
      },
      {
        heading: 'Trademarks',
        paragraphs: [
          'Chrome, Brave, Edge, Arc, Safari, Dia, Zen, Vivaldi, Mac, macOS, Keychain, and Touch ID are trademarks of their respective owners. Anti is not affiliated with or endorsed by any of those browser vendors.',
        ],
      },
    ],
  },
  {
    slug: 'security',
    navLabel: 'Report a security issue',
    eyebrow: 'Legal',
    title: 'Report a Security Issue',
    lede: 'How to responsibly disclose vulnerabilities in the Anti browser or website.',
    sections: [
      {
        heading: 'What to include in a report',
        paragraphs: [
          'If you discover a security vulnerability in Anti’s browser process, preload bridges, password vault, or Firebase rules, please share clear reproduction steps, affected versions, and potential impact so we can verify and patch it quickly.',
        ],
        bullets: [
          'Do not access, modify, or exfiltrate other users’ data when testing.',
          'Avoid public disclosure until a fix is released and verified.',
          'For urgent issues affecting the community or waitlist backend, report privately via our team contact channel or repository security advisory.',
        ],
      },
    ],
  },
];

export const INFO_BY_KIND: Record<InfoCategory, { title: string; pages: InfoPage[] }> = {
  compare: { title: 'Compare Anti', pages: COMPARE_PAGES },
  guides: { title: 'Guides', pages: GUIDE_PAGES },
  legal: { title: 'Legal & Privacy', pages: LEGAL_PAGES },
};
