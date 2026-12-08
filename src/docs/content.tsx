import type { ReactNode } from 'react';
import { THEMES } from '../lib/themes';
import { Code, DocLink, Keys, Menu, Note, Table } from './ui';

// Every fact here was checked against the Anti source (src/main, src/renderer, test/) for the beta.
// Keep it that way: when the app changes, change the page.

export type Group = 'Introduction' | 'Getting started' | 'User manual' | 'Developers';
export const GROUPS: Group[] = ['Introduction', 'Getting started', 'User manual', 'Developers'];

export interface Section { id: string; title: string; body: ReactNode }
export interface Page { slug: string; group: Group; title: string; description: string; intro?: ReactNode; sections: Section[] }

export const PAGES: Page[] = [
  /* ===================== INTRODUCTION ===================== */
  {
    slug: 'home', group: 'Introduction', title: 'Documentation',
    description: 'How to install, set up and use Anti, the open-source sidebar browser for Mac.',
    intro: <p>Anti keeps your tabs in a sidebar, groups them into spaces with their own colors and logins, and splits the window into up to four pages. Everything stays on your Mac. Start with <DocLink to="install">installing Anti</DocLink>, or jump to a topic below.</p>,
    sections: [],
  },
  {
    slug: 'faq', group: 'Introduction', title: 'FAQ',
    description: 'Short answers to the questions people ask first.',
    sections: [
      { id: 'arc', title: 'Is Anti made by The Browser Company?', body: <p>No. Anti is an independent, open-source browser that works the way Arc's sidebar does. It can import your Arc spaces, but it isn't made by or affiliated with The Browser Company.</p> },
      { id: 'ai', title: 'Does Anti have AI features?', body: <p>No. There's no assistant, no summaries and no chat. Easel, Boosts and Notes are left out too.</p> },
      { id: 'sync', title: 'Does it sync between Macs?', body: <p>No. There's no account and no server. Your data stays in files on your Mac. See <DocLink to="privacy">Privacy & Security</DocLink>.</p> },
      { id: 'engine', title: 'What engine does Anti use?', body: <p>Chromium, through Electron 35. Sites behave as they do in Chrome.</p> },
      { id: 'extensions', title: 'Can I use Chrome extensions?', body: <p>Not yet.</p> },
      { id: 'platforms', title: 'Windows or Linux?', body: <p>Anti is built for macOS 11 or later. Keychain encryption, Touch ID and browser import are Mac-only.</p> },
      { id: 'download', title: 'Is there an app to download?', body: <p>Yes. The download on the home page is one disk image for Apple Silicon and Intel, signed and notarized by Apple. See <DocLink to="install">Install</DocLink>.</p> },
      { id: 'missing', title: 'What isn\'t in the beta yet?', body: (
        <ul>
          <li>Find in page, page zoom and a history view</li>
          <li>Saving a password when you sign in (passwords arrive by import)</li>
          <li>Private windows</li>
          <li>Chrome extensions</li>
        </ul>
      ) },
    ],
  },
  {
    slug: 'privacy', group: 'Introduction', title: 'Privacy & Security',
    description: 'What Anti stores, where it stores it, and what it sends over the network.',
    sections: [
      { id: 'local', title: 'Everything stays on your Mac', body: (
        <>
          <p>Anti has no servers and no accounts. It keeps three kinds of data, all in your user's Application Support folder:</p>
          <Table head={['File', 'Holds']} rows={[
            [<code>anti-state.json</code>, 'Spaces, folders, tabs, favorites, archive and settings'],
            [<code>anti-vault.json</code>, 'Saved passwords, each one encrypted'],
            ['A storage folder per profile', 'Cookies, logins, site storage and cache for that profile'],
          ]} />
          <p>Saves are written in the background, to a temporary file that then replaces the old one, so a crash never leaves half a file.</p>
        </>
      ) },
      { id: 'network', title: 'What Anti sends over the network', body: (
        <>
          <p>The pages you open, and three things Anti does on its own:</p>
          <ul>
            <li>It downloads each site's icon, and caches it.</li>
            <li>Hovering a tab in the sidebar opens a connection to its site, so the page loads sooner when you click.</li>
            <li>After an import, it fetches <code>/favicon.ico</code> for imported favorites and Arc pinned tabs, once each.</li>
          </ul>
          <p>There's no analytics, crash reporting or update check in the code. Searches go to the search engine you choose; Google is the default, and DuckDuckGo, Brave, Kagi, Startpage, Ecosia and Bing are in <Menu path="Settings › General" />.</p>
        </>
      ) },
      { id: 'passwords', title: 'Passwords', body: (
        <>
          <p>Each saved password is encrypted on its own with a key kept in the macOS Keychain (Electron's safeStorage). The file can only be read by your user account.</p>
          <p>Copying a password in Settings asks for Touch ID when your Mac has it, and the clipboard is cleared 45 seconds later (or when you quit), unless you've copied something else since.</p>
          <p>The autofill list is drawn by Anti above the page, not inside it, so a page can't read, restyle or click it. More in <DocLink to="passwords">Passwords and autofill</DocLink>.</p>
        </>
      ) },
      { id: 'sandbox', title: 'Pages are sandboxed', body: <p>Every tab runs in Chromium's sandbox with context isolation. The small script Anti adds to pages (to notice login fields) exposes nothing to the page and adds nothing to its DOM.</p> },
      { id: 'imports', title: 'Imports', body: <p>Importing reads the other browser's files directly on your Mac. Passwords are read only if you tick Passwords, after macOS asks you to allow access to that browser's key in the Keychain.</p> },
      { id: 'limits', title: 'Current limits', body: (
        <Note kind="warn" title="Not built yet">
          The beta doesn't show permission prompts for camera, microphone, location or notifications, and has no private windows. Ads and trackers are blocked by default. Electron's default is to allow those permission requests. Keep this in mind on sites you don't trust.
        </Note>
      ) },
    ],
  },

  /* ===================== GETTING STARTED ===================== */
  {
    slug: 'install', group: 'Getting started', title: 'Install',
    description: 'Download Anti for your Mac, or run the beta from its source code.',
    sections: [
      { id: 'download', title: 'Download the app', body: (
        <>
          <p>Download the disk image from the home page, open it and drag Anti to <b>Applications</b>. One download runs on Apple Silicon and Intel Macs with macOS 11 or later.</p>
          <p>Anti is signed with a Developer ID and notarized by Apple, so it opens like any other app.</p>
        </>
      ) },
      { id: 'requirements', title: 'Running from source', body: (
        <ul>
          <li>macOS 11 Big Sur or later</li>
          <li>Node.js and npm (a current LTS release)</li>
          <li>The Anti source folder</li>
        </ul>
      ) },
      { id: 'run', title: 'Run it', body: (
        <>
          <p>In the Anti folder, install the dependencies once, then start the app:</p>
          <Code>{'npm install\nnpm start'}</Code>
          <p>The first launch opens the <DocLink to="setup">first-run setup</DocLink>.</p>
        </>
      ) },
      { id: 'data', title: 'Where your data goes', body: <p>When run from source, Anti keeps its files in <code>~/Library/Application Support/anti</code>. Quitting saves immediately; otherwise changes are saved a moment after you make them.</p> },
      { id: 'reset', title: 'Start over', body: (
        <>
          <p>Quit Anti and move that folder to the Trash. The next launch starts fresh, with the first-run setup.</p>
          <Note kind="warn">This removes your spaces, tabs, settings, saved passwords and every profile's cookies.</Note>
        </>
      ) },
    ],
  },
  {
    slug: 'setup', group: 'Getting started', title: 'First-run setup',
    description: 'Six short screens the first time Anti opens.',
    sections: [
      { id: 'steps', title: 'The steps', body: (
        <ol>
          <li><b>Welcome to Anti.</b> A short greeting.</li>
          <li><b>Bring your stuff.</b> Import from another browser on this Mac, with the same options as <Menu path="Settings › Import" />. See <DocLink to="import">Import</DocLink>.</li>
          <li><b>Pick a look.</b> Choose a theme for your first space and give it a name. It applies as you pick.</li>
          <li><b>Choose a search engine.</b> Used when what you type isn't a web address.</li>
          <li><b>Learn the moves.</b> The command bar, hiding the sidebar, Ctrl+Tab, copying a link, swiping between spaces and split view.</li>
          <li><b>You're all set.</b> A summary of what you chose.</li>
        </ol>
      ) },
      { id: 'skip', title: 'Skip it, or see it again', body: <p><b>Skip setup</b> is on every screen. To see it again later, choose <Menu path="Anti › Show Welcome…" /> in the menu bar. Everything it sets can also be changed in Settings.</p> },
    ],
  },
  {
    slug: 'import', group: 'Getting started', title: 'Import from another browser',
    description: 'Bring spaces, bookmarks, passwords and settings from Arc, Chrome, Brave, Edge or Safari.',
    intro: <p>Open <Menu path="Settings › Import" /> (or the import step of the first-run setup). Anti lists the browsers it finds on this Mac and what each can bring.</p>,
    sections: [
      { id: 'what', title: 'What comes over', body: (
        <Table head={['From', 'What comes over']} rows={[
          ['Arc', 'Spaces with names, emoji icons, accent and sidebar colors · pinned folders and tabs · Today tabs · Favorites · profiles · bookmarks · passwords · homepage and search engine'],
          ['Chrome, Brave, Edge', 'Bookmarks (one space per profile, folders kept, plus Other and Mobile Bookmarks) · profiles · passwords · homepage and search engine'],
          ['Safari', 'Bookmarks bar, Bookmarks Menu, other folders and Reading List · homepage and search engine'],
          ['A file', 'Bookmarks HTML exported by any browser, Firefox included · passwords CSV from Chrome, Arc, Edge, Brave, Safari or Passwords, and Firefox'],
        ]} />
      ) },
      { id: 'options', title: 'Choosing what to import', body: (
        <>
          <p>Pick a browser, then tick what you want: Spaces, Today tabs, Favorites, Bookmarks, Profiles, Passwords and Settings. For browsers with several profiles, pick which profiles to read. Today tabs and Passwords start unticked.</p>
          <p>Ticking <b>Profiles</b> creates a matching Anti profile for each browser profile, so their cookies and logins stay separate. See <DocLink to="profiles">Profiles</DocLink>.</p>
        </>
      ) },
      { id: 'keychain', title: 'Passwords from Arc, Chrome, Brave and Edge', body: (
        <>
          <p>These browsers lock their passwords with a key in your Keychain. When you import passwords, macOS asks whether to let Anti use that key (for example "Chrome Safe Storage").</p>
          <Note kind="tip" title="Click Allow, not Always Allow">Always Allow would let any app on this Mac read that key later without asking, and with it every password saved in that browser.</Note>
        </>
      ) },
      { id: 'safari', title: 'Safari', body: (
        <>
          <p>macOS protects Safari's files. Give Anti <b>Full Disk Access</b> in <Menu path="System Settings › Privacy & Security › Full Disk Access" />, then quit and reopen Anti. The import screen links straight to that setting.</p>
          <p>Safari passwords can't be read by other apps. In Safari choose <Menu path="File › Export › Passwords…" />, then use <b>Import from file</b> with the CSV.</p>
        </>
      ) },
      { id: 'twice', title: 'Importing again', body: (
        <ul>
          <li>Spaces remember where they came from. A second import adds only what's missing ("Already imported: …").</li>
          <li>Favorites whose address is already a favorite are skipped.</li>
          <li>Passwords update in place, matched by site and username.</li>
          <li>Links a tab can't open, like <code>chrome://</code> and <code>arc://</code> pages or bookmarklets, are left out and counted.</li>
        </ul>
      ) },
      { id: 'after', title: 'After importing', body: <p>Imported tabs don't load until you click them. Arc themes keep each space's hue, darkened so white sidebar text stays readable. Arc icons drawn with symbols have no emoji equivalent, so those spaces get ✦.</p> },
    ],
  },

  /* ===================== USER MANUAL ===================== */
  {
    slug: 'sidebar', group: 'User manual', title: 'Sidebar and tabs',
    description: 'Favorites up top, pinned tabs in folders, today\'s tabs below.',
    sections: [
      { id: 'layout', title: 'How the sidebar is laid out', body: (
        <Table head={['Part', 'What it is']} rows={[
          ['Favorites', 'A grid of tiles at the top for the sites you use constantly.'],
          ['Pinned', 'Tabs and nested folders you keep. They stay until you remove them.'],
          ['Today', 'New tabs land here, newest first. They archive themselves when you stop using them.'],
          ['Footer', 'The Library button, a dot for each space, and the spaces menu.'],
        ]} />
      ) },
      { id: 'new', title: 'Opening and closing tabs', body: (
        <ul>
          <li><Keys k="⌘ T" /> opens the <DocLink to="command-bar">command bar</DocLink>; what you open lands at the top of Today.</li>
          <li><Keys k="⌘ W" /> closes the current tab. <Keys k="⌘ ⇧ T" /> reopens the last closed Today tab (Anti remembers 30).</li>
          <li>Links a page opens in a new window open as new tabs instead.</li>
          <li>A tab loads only when you first click it, so a long sidebar costs nothing.</li>
        </ul>
      ) },
      { id: 'pin', title: 'Pinning and renaming', body: (
        <ul>
          <li><Keys k="⌘ D" /> pins or unpins the current tab. You can also drag a tab between Pinned and Today.</li>
          <li>Double-click a tab, or right-click › <b>Rename…</b>, to give it your own name. It sticks when the page title changes; clear it to go back.</li>
        </ul>
      ) },
      { id: 'menu', title: 'The tab menu', body: <p>Right-click a tab for Open, Split Right, Split Down, Rename…, Copy Link, Add to Favorites, Pin or Unpin, Archive and Close.</p> },
      { id: 'archive', title: 'Auto-archive and the Library', body: (
        <>
          <p>Today tabs you haven't used for 12 hours move to the archive. Change the number of hours in <Menu path="Settings › General" />; 0 turns it off. Pinned tabs and favorites are never archived.</p>
          <p>The <b>Library</b> button at the bottom left lists the 14 most recently archived tabs (Anti keeps the last 200), plus Reopen Closed Tab and Settings. Click an archived tab to bring it back.</p>
        </>
      ) },
      { id: 'resize', title: 'Resizing and hiding', body: <p>Drag the sidebar's right edge to resize it, from 200 to 440 pixels. <Keys k="⌘ S" /> hides it so the page gets the whole window, and brings it back.</p> },
      { id: 'top', title: 'The top bar', body: <p>Above the page: show or hide the sidebar, back, forward and reload, then the space name, the site and the page title. When a tab is playing sound, a small pill there shows it, with play/pause and mute. See <DocLink to="media">Downloads, media and the page menu</DocLink>.</p> },
    ],
  },
  {
    slug: 'favorites', group: 'User manual', title: 'Favorites and folders',
    description: 'Keep the sites you use most one click away, and file the rest.',
    sections: [
      { id: 'favorites', title: 'Favorites', body: (
        <>
          <p>Favorites are the tiles at the top of the sidebar. Each space has its own set.</p>
          <ul>
            <li>Drag a tab up into the tiles, or right-click it › <b>Add to Favorites</b>.</li>
            <li>Right-click a favorite › <b>Remove from Favorites</b> to move it back to Today.</li>
            <li>Favorites can't be archived. Pinning doesn't apply to them; they're already kept.</li>
          </ul>
        </>
      ) },
      { id: 'folders', title: 'Folders', body: (
        <ul>
          <li><Keys k="⌘ ⇧ N" /> makes a new folder in Pinned and starts renaming it.</li>
          <li>Folders can hold folders. Right-click a folder › <b>New Folder Inside</b>.</li>
          <li>Click a folder to open or close it. Double-click or right-click › <b>Rename</b> to rename it.</li>
          <li>Drag tabs and folders to reorder them or move them into a folder.</li>
        </ul>
      ) },
      { id: 'delete', title: 'Deleting a folder', body: <p>Right-click › <b>Delete Folder</b>. The tabs inside move to the archive, so you can bring them back from the Library.</p> },
    ],
  },
  {
    slug: 'spaces', group: 'User manual', title: 'Spaces',
    description: 'Separate sets of tabs, each with its own colors and, if you like, its own logins.',
    sections: [
      { id: 'what', title: 'What a space holds', body: <p>Each space has a name, an emoji icon, a theme, its own favorites, pinned tabs and Today tabs, and it remembers which tab you had open. Your first space is called Personal.</p> },
      { id: 'switch', title: 'Switching spaces', body: (
        <ul>
          <li>Swipe sideways with two fingers on the sidebar. The window's colors crossfade as you go.</li>
          <li>Click a dot at the bottom of the sidebar.</li>
          <li><Keys k="⌘ ⌥ →" /> and <Keys k="⌘ ⌥ ←" /> go to the next and previous space.</li>
          <li>Use the spaces menu at the bottom right.</li>
        </ul>
      ) },
      { id: 'manage', title: 'Creating and editing', body: (
        <>
          <p>Make a space from the spaces menu or <Menu path="Spaces › New Space" />. A new space gets a random accent color.</p>
          <p>In <Menu path="Settings › Spaces" /> you can rename spaces, change their icons, pick their <DocLink to="profiles">profile</DocLink>, drag them into a new order and delete them. There's always at least one space. Right-clicking a space also offers Rename Space, Theme… and Delete Space.</p>
        </>
      ) },
      { id: 'video', title: 'Leaving a space while a video plays', body: <p>With Mini Player on, a playing video pops into picture-in-picture when you switch away. See <DocLink to="media">Mini Player</DocLink>.</p> },
    ],
  },
  {
    slug: 'profiles', group: 'User manual', title: 'Profiles',
    description: 'Separate cookies and logins, so a space can be signed in to different accounts.',
    sections: [
      { id: 'what', title: 'What a profile is', body: <p>A profile is its own cookie jar: cookies, logins, site storage and cache. Every space uses one. The <b>Default</b> profile always exists; each other profile you add is kept completely apart from it.</p> },
      { id: 'create', title: 'Creating profiles', body: <p>Add, rename and delete profiles in <Menu path="Settings › Profiles" />. Importing with <b>Profiles</b> ticked creates one for each browser profile you import.</p> },
      { id: 'assign', title: 'Choosing a space\'s profile', body: (
        <>
          <p>In <Menu path="Settings › Spaces" />, pick a profile for each space. The space's tabs and favorites use it.</p>
          <p>Changing it reopens that space's open tabs in the new profile, so you'll see that profile's logins.</p>
        </>
      ) },
      { id: 'links', title: 'Links keep their login', body: <p>A link a page opens keeps that page's profile, even when it lands in a space that uses another. Reopened and restored tabs keep theirs too. Once you move such a tab to another space or to favorites, it takes that place's profile.</p> },
      { id: 'delete', title: 'Deleting a profile', body: <Note kind="warn">Deleting a profile moves its spaces back to Default and wipes its cookies, storage and cache. You'll be signed out of everything you used in it.</Note> },
    ],
  },
  {
    slug: 'split-view', group: 'User manual', title: 'Split view',
    description: 'Show up to four tabs side by side or top and bottom.',
    sections: [
      { id: 'drag', title: 'Splitting by dragging', body: (
        <>
          <p>Drag a tab from the sidebar onto the page. A highlight shows where it will go:</p>
          <Table head={['Drop on', 'Result']} rows={[
            ['Left or right edge', 'Split Left / Split Right: side by side'],
            ['Top or bottom edge', 'Split Top / Split Bottom: one above the other'],
            ['The middle', 'Open Here, or Replace that pane in a split'],
          ]} />
          <p>Splits nest, so you can mix rows and columns, up to <b>four panes</b>.</p>
        </>
      ) },
      { id: 'menu', title: 'Splitting from the menu', body: <p>Right-click a tab › <b>Split Right</b> or <b>Split Down</b> to split it with the tab you're on. In a page, right-click a link › <b>Open Link in Split View</b>.</p> },
      { id: 'panes', title: 'Working in panes', body: (
        <ul>
          <li>Each pane has its own header with back, forward, reload, copy link and close.</li>
          <li>Drag a divider to resize panes (15% to 85%). Double-click a divider to reset it to half and half.</li>
          <li>Close a pane from its header, or <Menu path="View › Close Split Pane" />.</li>
        </ul>
      ) },
      { id: 'saved', title: 'Splits are remembered', body: <p>Click any tab that's part of a split and the whole split comes back.</p> },
    ],
  },
  {
    slug: 'command-bar', group: 'User manual', title: 'Command bar',
    description: 'One box for addresses, searches and the tabs you already have open.',
    sections: [
      { id: 'open', title: 'Opening it', body: <p><Keys k="⌘ T" /> or <Keys k="⌘ L" />. It opens over the page with "Search or enter URL…".</p> },
      { id: 'type', title: 'What you can type', body: (
        <Table head={['You type', 'Anti opens']} rows={[
          [<code>example.com</code>, 'https://example.com'],
          [<code>localhost:3000</code>, 'http://localhost:3000'],
          [<code>https://…</code>, 'Any full address, as typed'],
          ['Anything else', 'A search with your search engine'],
        ]} />
      ) },
      { id: 'jump', title: 'Jumping to a tab', body: <p>As you type, the bar matches your open tabs in every space and your favorites. Use <Keys k="↑ ↓" /> to pick one of the top seven and <Keys k="↵" /> to go there, instead of opening a duplicate. <Keys k="Esc" /> closes the bar.</p> },
      { id: 'engine', title: 'Changing the search engine', body: <p>In <Menu path="Settings › General" />: Google (default), DuckDuckGo, Bing, Brave, Kagi, Ecosia or Startpage, or a custom address with <code>%s</code> where the search terms go.</p> },
    ],
  },
  {
    slug: 'switcher', group: 'User manual', title: 'Tab switcher',
    description: 'Hold Control and tap Tab to go back to recent tabs, with live previews.',
    sections: [
      { id: 'use', title: 'Using it', body: (
        <ul>
          <li>Hold <Keys k="⌃" /> and tap <Keys k="Tab" />. Tabs appear in the order you last used them, with a preview of each.</li>
          <li>Keep tapping Tab to move on; add <Keys k="⇧" /> to go back. Release <Keys k="⌃" /> to switch. <Keys k="Esc" /> cancels.</li>
          <li>A quick tap flips straight to the previous tab without showing the panel.</li>
        </ul>
      ) },
      { id: 'which', title: 'Which tabs appear', body: <p>Up to 16: the current space's favorites and tabs. Previews come from the last time you looked at each tab.</p> },
      { id: 'remap', title: 'Changing the shortcut', body: <p>Ctrl+Tab is the one shortcut that can't be remapped.</p> },
    ],
  },
  {
    slug: 'shortcuts', group: 'User manual', title: 'Keyboard shortcuts',
    description: 'Every default shortcut, and how to change them.',
    sections: [
      { id: 'defaults', title: 'Defaults', body: (
        <Table head={['Action', 'Shortcut']} rows={[
          ['New tab / command bar', <Keys k="⌘ T" />],
          ['Command bar (alternate)', <Keys k="⌘ L" />],
          ['Close tab', <Keys k="⌘ W" />],
          ['Reopen closed tab', <Keys k="⌘ ⇧ T" />],
          ['Pin or unpin tab', <Keys k="⌘ D" />],
          ['Copy current URL', <Keys k="⌘ ⇧ C" />],
          ['Copy URL as Markdown', <Keys k="⌘ ⇧ ⌥ C" />],
          ['Show or hide sidebar', <Keys k="⌘ S" />],
          ['Reload', <Keys k="⌘ R" />],
          ['Back / forward', <Keys k="⌘ [ / ⌘ ]" />],
          ['New folder', <Keys k="⌘ ⇧ N" />],
          ['Next / previous space', <Keys k="⌘ ⌥ → / ⌘ ⌥ ←" />],
          ['Settings', <Keys k="⌘ ," />],
          ['Switch tabs, most recent first', <Keys k="⌃ Tab" />],
        ]} />
      ) },
      { id: 'change', title: 'Changing a shortcut', body: <p>Open <Menu path="Settings › Shortcuts" />, click a shortcut, then type the new keys. <Keys k="Esc" /> cancels. Every shortcut except Ctrl+Tab can be changed.</p> },
      { id: 'copy', title: 'Copying links', body: <p><Keys k="⌘ ⇧ C" /> copies the page's address. <Keys k="⌘ ⇧ ⌥ C" /> copies it as Markdown, <code>[Page title](address)</code>. A small toast drops in to confirm.</p> },
      { id: 'gestures', title: 'Gestures', body: (
        <ul>
          <li>Two-finger swipe sideways on the sidebar: change space.</li>
          <li>Drag a tab onto the page: split view.</li>
          <li>Double-click a split divider: reset it.</li>
        </ul>
      ) },
    ],
  },
  {
    slug: 'themes', group: 'User manual', title: 'Themes',
    description: 'Give each space its own colors.',
    sections: [
      { id: 'presets', title: 'Presets', body: (
        <>
          <p>Open <Menu path="Settings › Appearance" />, choose the space, and click a preset. The whole window takes the color: sidebar, top bar and the edges around the page.</p>
          <Table head={['Preset', 'Accent', 'Sidebar']} rows={THEMES.map((t) => [
            <span className="d-sw"><i style={{ background: t.color2 ? `linear-gradient(${t.angle}deg, ${t.color}, ${t.color2})` : t.color }} />{t.name}</span>,
            <span className="d-sw"><i className="dot" style={{ background: t.accent }} /><code>{t.accent}</code></span>,
            <code>{t.color2 ? `${t.color} → ${t.color2}` : t.color}</code>,
          ])} />
        </>
      ) },
      { id: 'custom', title: 'Your own colors', body: (
        <ul>
          <li><b>Accent:</b> ten macOS-style color wells, or any color from the picker.</li>
          <li><b>Sidebar:</b> a solid color or a two-color gradient with an angle, plus quick dark tones (Graphite, Ink, Plum, Pine, Oxblood, Navy, Umber).</li>
        </ul>
      ) },
      { id: 'light', title: 'Light sidebars', body: <p>When a sidebar color is light, Anti switches the interface to dark text automatically. Accent colors are adjusted so they stay readable on both light and dark backgrounds.</p> },
    ],
  },
  {
    slug: 'passwords', group: 'User manual', title: 'Passwords and autofill',
    description: 'Saved logins, encrypted on your Mac and filled only when you ask.',
    sections: [
      { id: 'get', title: 'Getting passwords into Anti', body: <p>The beta gets passwords by <DocLink to="import">import</DocLink>: from Arc, Chrome, Brave or Edge directly, or from a CSV file. It doesn't yet offer to save a password when you sign in, or let you add one by hand.</p> },
      { id: 'fill', title: 'Filling a login', body: (
        <>
          <p>On a site with a saved login, click into the username or password field (or press <Keys k="↓" />, or start typing a username). An <b>Anti Passwords</b> list appears under the field, showing usernames only.</p>
          <p>Click one, or use <Keys k="↑ ↓" /> and <Keys k="↵" />. <Keys k="Esc" /> hides the list. Nothing is filled until you pick.</p>
        </>
      ) },
      { id: 'rules', title: 'When the list appears', body: (
        <ul>
          <li>Only after your own click or keypress. A page focusing a field by itself does nothing.</li>
          <li>Only on the site the login was saved for: same scheme, host and port (<code>www.</code> is ignored).</li>
          <li>Only in the page itself, not in embedded frames or sandboxed pages. Navigating away closes it.</li>
          <li>Picks in the first half second after the list appears or moves are ignored, so a page can't trick you into clicking.</li>
        </ul>
      ) },
      { id: 'manage', title: 'Managing saved passwords', body: <p>In <Menu path="Settings › Passwords" /> you can search, copy a password (Touch ID when available; the clipboard clears after 45 seconds), delete one, or clear them all.</p> },
    ],
  },
  {
    slug: 'media', group: 'User manual', title: 'Downloads, media and the page menu',
    description: 'Where downloads go, the audio pill, Mini Player and right-click in pages.',
    sections: [
      { id: 'downloads', title: 'Downloads', body: <p>Downloads save straight to your Downloads folder, with no dialog. If a file with that name exists, Anti adds a number: <code>file (1).pdf</code>. A toast tells you when it's done. <Menu path="File › Show Downloads" /> opens the folder.</p> },
      { id: 'audio', title: 'The audio pill', body: <p>When a tab plays sound, a pill in the top bar shows it, with play/pause and mute, so you can stop it without finding the tab. It shows the tab that most recently started playing, or the one paused last. Videos that autoplay muted never show it.</p> },
      { id: 'mini', title: 'Mini Player', body: <p>Switch away from a playing video, to another tab or another space, and it pops into a floating picture-in-picture window. Come back and it returns to the page. Turn it off in <Menu path="Settings › General" />.</p> },
      { id: 'context', title: 'Right-click in a page', body: (
        <Table head={['On', 'You get']} rows={[
          ['A link', 'Open Link in New Tab, Open Link in Split View, Copy Link Address, Copy Link Text, Download Linked File'],
          ['An image', 'Open Image in New Tab, Save Image, Copy Image, Copy Image Address'],
          ['Video or audio', 'Loop, Show Controls'],
          ['Selected text or a field', 'Cut, Copy, Paste, Paste and Match Style, spelling suggestions, Add to Dictionary'],
          ['The page', 'Back, Forward, Reload, Copy Page URL, Save Page As…, Print…, View Page Source, Inspect Element'],
        ]} />
      ) },
    ],
  },
  {
    slug: 'settings', group: 'User manual', title: 'Settings',
    description: 'What each settings pane controls.',
    intro: <p>Open Settings with <Keys k="⌘ ," />, from the Library button, or from <Menu path="Anti › Settings…" />.</p>,
    sections: [
      { id: 'panes', title: 'Panes', body: (
        <Table head={['Pane', 'What\'s there']} rows={[
          ['General', 'Search engine, homepage (opens when no tabs are open), Mini Player, auto-archive hours'],
          ['Appearance', 'Theme presets, accent color and sidebar color for each space'],
          ['Spaces', 'Rename, icon, profile, order and delete for each space; New Space'],
          ['Profiles', 'Add, rename and delete profiles, and see which spaces use each'],
          ['Passwords', 'Search, copy, delete or clear saved passwords'],
          ['Import', 'Browsers found on this Mac, and import from a file'],
          ['Shortcuts', 'Change any shortcut except Ctrl+Tab'],
        ]} />
      ) },
    ],
  },

  /* ===================== DEVELOPERS ===================== */
  {
    slug: 'architecture', group: 'Developers', title: 'Architecture',
    description: 'How the Anti source is put together.',
    sections: [
      { id: 'stack', title: 'Stack', body: <p>Electron 35, plain CommonJS JavaScript, HTML and CSS. No build step and no runtime dependencies besides Electron. The window is a <code>BaseWindow</code> holding one <code>WebContentsView</code> per open tab, plus a view each for Anti's own interface.</p> },
      { id: 'files', title: 'Main files', body: (
        <Table head={['File', 'Does']} rows={[
          [<code>src/main/main.js</code>, 'Window, tab lifecycle, the state tree, layout, menus, shortcuts, IPC'],
          [<code>src/main/store.js</code>, 'Loading and saving anti-state.json; default settings and shortcuts'],
          [<code>src/main/vault.js</code>, 'The encrypted password store and its settings IPC'],
          [<code>src/main/autofill.js</code>, 'The autofill list: when it opens, where it\'s drawn, what a pick may fill'],
          [<code>src/main/importers/</code>, 'Arc, Chromium (Chrome, Brave, Edge), Safari and file importers'],
          [<code>src/main/downloads.js</code>, 'Saving downloads with unique names'],
          [<code>src/main/context-menu.js</code>, 'The right-click menu in pages'],
          [<code>src/main/welcome.js</code>, 'The first-run setup\'s lifecycle'],
          [<code>src/renderer/</code>, 'Sidebar, top bar, command bar, switcher, toasts, split-view chrome, settings, welcome, autofill list'],
        ]} />
      ) },
      { id: 'state', title: 'State model', body: <p>Each space has <code>favorites[]</code>, <code>pinned[]</code> (a tree of tab and folder nodes) and <code>unpinned[]</code> (the Today list), plus its theme and profile. Splits are binary trees of panes. Tabs only get a live view when first opened.</p> },
      { id: 'views', title: 'Views and smoothness', body: <p>Overlays (command bar, switcher, settings, toasts) are kept painted and parked off screen, so they appear on the first frame. Background tabs are hidden rather than resized. Sidebar updates are batched per frame; saves are debounced and written atomically.</p> },
    ],
  },
  {
    slug: 'contribute', group: 'Developers', title: 'Tests and contributing',
    description: 'Running the tests, and what\'s planned.',
    sections: [
      { id: 'tests', title: 'Running the tests', body: (
        <>
          <p>The tests use Node's built-in test runner and load the main-process code against a fake <code>electron</code> module, so they run without opening a window:</p>
          <Code>{'node --test test/'}</Code>
          <p>There are suites for the main process, importers (with fixture browser profiles), the vault, autofill and the settings UI.</p>
        </>
      ) },
      { id: 'style', title: 'Code style', body: <ul><li>CommonJS, no build step, no new runtime dependencies.</li><li>Keep motion short and never flash: show and hide views without stale frames.</li><li>Comments explain why, next to the code they explain.</li></ul> },
      { id: 'known', title: 'Known rough edges', body: <ul><li>The drop indicator near section edges can be fiddly when dragging.</li><li>Pinned tabs you've never opened show a plain dot until their first load.</li></ul> },
      { id: 'next', title: 'Planned', body: <ul><li>Find in page, zoom and history</li><li>Saving passwords as you sign in</li><li>Permission prompts for camera, microphone, location and notifications</li><li>Tab suspension, and a full archive view</li></ul> },
    ],
  },
];

export const pageBySlug = (slug: string) => PAGES.find((p) => p.slug === slug);

/** Cards on the docs home page. */
export const HOME_CARDS: { slug: string; blurb: string }[] = [
  { slug: 'install', blurb: 'Download the app, or run it from source' },
  { slug: 'import', blurb: 'Bring your Arc, Chrome or Safari setup' },
  { slug: 'spaces', blurb: 'Separate worlds, one window' },
  { slug: 'split-view', blurb: 'Up to four pages side by side' },
  { slug: 'shortcuts', blurb: 'Every shortcut, and how to change it' },
  { slug: 'passwords', blurb: 'Encrypted logins, filled when you ask' },
  { slug: 'privacy', blurb: 'What stays on your Mac' },
  { slug: 'faq', blurb: 'Quick answers' },
  { slug: 'architecture', blurb: 'How the source fits together' },
];
