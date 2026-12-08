import { useState, type ReactNode } from 'react';
import { archName, macName, sizeMB, type Release } from '../../lib/release';
import { reveal } from '../../lib/reveal';
import SwipeToast from '../SwipeToast';

export const DownIcon = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.5v9m0 0l-3.5-3.5M10 12.5l3.5-3.5M4.5 16h11" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const Arrow = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 13l6-6M8 7h5v5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** The primary download button. With no release yet it points at the "Get the beta" section instead. */
export function DownloadButton({ rel, label = 'Download for Mac', className = '' }: { rel: Release | null; label?: string; className?: string }) {
  const [toast, setToast] = useState(false);
  if (!rel) return <a className={`an-btn dark ${className}`} href="#get">Get the beta</a>;
  const steps = () => document.querySelector('#get .install')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  return (
    <>
      <a className={`an-btn dark ${className}`} href={rel.url} download={rel.url.startsWith('/') ? rel.file || true : undefined} onClick={() => setToast(true)}>
        <DownIcon />{label}
      </a>
      <SwipeToast open={toast} onClose={() => setToast(false)} title={`Downloading Anti ${rel.version}`}
        description="When it's done, open it and drag Anti to Applications." actionLabel="Steps" onAction={steps} duration={6000} closeButton={false} />
    </>
  );
}

export const relMeta = (rel: Release) => `Version ${rel.version} · ${sizeMB(rel.size)} · ${archName(rel.arch)} · ${macName(rel.minMac)} or later`;

/** A section heading block: the title (with an italic serif half), an optional line under it and a link. */
export function Head({ id, children, sub, link }: { id: string; children: ReactNode; sub?: ReactNode; link?: [string, string] }) {
  return (
    <div className="an-head" ref={reveal} data-reveal>
      <h2 id={id}>{children}</h2>
      {sub && <p>{sub}</p>}
      {link && <a className="an-chip-link" href={link[1]}>{link[0]}<Arrow /></a>}
    </div>
  );
}

