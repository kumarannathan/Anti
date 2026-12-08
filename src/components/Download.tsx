import { useState } from 'react';
import { archName, macName, sizeMB, type Release } from '../lib/release';
import SwipeToast from './SwipeToast';

/** "Download for Mac" with the version, size, chips and macOS version under it. */
export function Download({ rel }: { rel: Release }) {
  const [toast, setToast] = useState(false);
  const steps = () => document.querySelector('#get .install')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  return (
    <div className="dl">
      <SwipeToast
        open={toast}
        onClose={() => setToast(false)}
        title={`Downloading Anti ${rel.version}`}
        description="When it's done, open it and drag Anti to Applications."
        actionLabel="Steps"
        onAction={steps}
        duration={6000}
        closeButton={false}
      />
      <a className="btn dark" href={rel.url} download={rel.url.startsWith('/') ? rel.file || true : undefined} onClick={() => setToast(true)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.5v9m0 0l-3.5-3.5M10 12.5l3.5-3.5M4.5 16h11" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Download for Mac
      </a>
      <p className="dl-meta">Version {rel.version} · {sizeMB(rel.size)} · {archName(rel.arch)} · {macName(rel.minMac)} or later</p>
    </div>
  );
}

const STEPS: [string, string][] = [
  ['Open the downloaded file', 'Anti-*.dmg is in your Downloads folder.'],
  ['Drag Anti to Applications', 'Drop the Anti icon on the Applications folder in the window that opens.'],
  ['Open Anti', 'Launch it from Applications or Spotlight. The first run walks you through importing from your current browser.'],
];

export function Install({ rel }: { rel: Release }) {
  return (
    <div className="install">
      <ol>
        {STEPS.map(([t, d], i) => (
          <li key={t}><span className="n">{i + 1}</span><div><b>{t}</b><p>{i === 0 ? d.replace('Anti-*.dmg', rel.file || 'The disk image') : d}</p></div></li>
        ))}
      </ol>
      {!rel.notarized && (
        <p className="note">This beta isn't notarized by Apple yet, so macOS warns you the first time you open it. Right-click Anti in Applications and choose Open. On macOS 15 and later, go to System Settings › Privacy &amp; Security and click Open Anyway.</p>
      )}
    </div>
  );
}
