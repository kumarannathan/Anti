import type { ReactNode } from 'react';

// Small building blocks for doc pages.

/** Key caps for a shortcut: <Keys k="⌘ ⇧ T" /> */
export const Keys = ({ k }: { k: string }) => (
  <span className="d-keys">{k.split(' ').map((x, i) => (x === '/' || x === 'or' ? <span key={i} className="d-or">{x}</span> : <kbd key={i}>{x}</kbd>))}</span>
);

export const Note = ({ children, kind = 'note', title }: { children: ReactNode; kind?: 'note' | 'warn' | 'tip'; title?: string }) => (
  <div className={`d-call d-${kind}`} role="note">
    <b>{title ?? (kind === 'warn' ? 'Heads up' : kind === 'tip' ? 'Tip' : 'Note')}</b>
    <div>{children}</div>
  </div>
);

export const Code = ({ children }: { children: string }) => <pre className="d-code"><code>{children}</code></pre>;

/** Link to another doc page (and optionally one of its sections). */
export const DocLink = ({ to, children }: { to: string; children: ReactNode }) => <a href={`#/${to}`}>{children}</a>;

export const Menu = ({ path }: { path: string }) => <span className="d-menu">{path.split(' › ').join(' › ')}</span>;

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="d-table">
      <table>
        <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
