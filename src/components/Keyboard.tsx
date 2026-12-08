// Default shortcuts, from the app's src/main/store.js (DEFAULT_SHORTCUTS) and the Ctrl+Tab switcher
const KEYS: [string, string[]][] = [
  ['New tab, or find an open one', ['⌘', 'T']],
  ['Recent tabs', ['⌃', 'Tab']],
  ['Close tab', ['⌘', 'W']],
  ['Reopen closed tab', ['⌘', '⇧', 'T']],
  ['Pin or unpin', ['⌘', 'D']],
  ['Show or hide the sidebar', ['⌘', 'S']],
  ['Next or previous space', ['⌘', '⌥', '→', '←']],
  ['New folder', ['⌘', '⇧', 'N']],
  ['Copy URL', ['⌘', '⇧', 'C']],
  ['Copy as Markdown link', ['⌘', '⇧', '⌥', 'C']],
];

export const Caps = ({ keys }: { keys: string[] }) => (
  <span className="caps">{keys.map((k, i) => <kbd className="cap" key={i}>{k}</kbd>)}</span>
);

export function Shortcuts() {
  return (
    <section className="sect" id="shortcuts" aria-labelledby="kb-h">
      <div className="split-head">
        <h2 id="kb-h">Shortcuts</h2>
        <p className="sub">The defaults. Change any of them in Settings.</p>
      </div>
      <div className="keys">{KEYS.map(([t, k]) => <div className="krow" key={t}><span>{t}</span><Caps keys={k} /></div>)}</div>
    </section>
  );
}
