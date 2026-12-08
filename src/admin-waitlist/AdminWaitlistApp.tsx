import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore';
import { Logo } from '../components/Icons';
import { getFirebaseServices, isEmulatorUrl, trackAnalyticsEvent } from '../lib/firebase';
import { isDark, setTheme, useTheme } from '../lib/theme';
import { BROWSER_OPTIONS, INTEREST_OPTIONS, SOURCE_OPTIONS, isPreviewMode } from '../waitlist/waitlistApi';

type WaitlistStatus = 'waiting' | 'invited' | 'joined';

interface WaitlistRecord {
  id: string;
  email: string;
  normalizedEmail: string;
  name: string | null;
  source: string;
  sourceDetails: string | null;
  currentBrowser: string;
  interests: string[];
  attribution: {
    utmSource?: string | null;
    utmMedium?: string | null;
    utmCampaign?: string | null;
    utmContent?: string | null;
    referrer?: string | null;
    landingPage?: string | null;
  };
  referralCode: string | null;
  referredBy: string | null;
  referralCount: number;
  status: WaitlistStatus;
  createdAt: number;
  updatedAt: number;
  inviteSentAt: number | null;
  joinedAt: number | null;
}

interface SummaryData {
  opened?: number;
  started?: number;
  reachedEmail?: number;
  submitted?: number;
  abandoned?: number;
  totalSignups?: number;
  waitingCount?: number;
  invitedCount?: number;
  activatedCount?: number;
  referredSignups?: number;
  byUtmSource?: Record<string, number>;
}

const site = typeof window !== 'undefined' && window.location.pathname.endsWith('/admin/waitlist') ? '../' : `${import.meta.env.BASE_URL}../../`;
const PREVIEW_KEY = 'anti-waitlist-preview-v1';

const toMs = (v: unknown): number | null =>
  v instanceof Timestamp ? v.toMillis() : typeof v === 'number' ? v : null;

const fmtDate = (ms: number | null) =>
  ms ? new Date(ms).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

const fmtDateTime = (ms: number | null) =>
  ms ? new Date(ms).toLocaleString('en', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—';

const csvEscape = (v: unknown) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;   // sign-ups are public input: a spreadsheet must not run them as formulas
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

function ThemeToggle() {
  useTheme();
  return (
    <button type="button" className="an-round" aria-label="Switch light or dark" onClick={() => setTheme(isDark() ? 'light' : 'dark')}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M10 3.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" /></svg>
    </button>
  );
}

function toRecord(id: string, d: DocumentData): WaitlistRecord {
  return {
    id,
    email: d.email ?? '',
    normalizedEmail: d.normalizedEmail ?? '',
    name: d.name ?? null,
    source: d.source ?? 'Other',
    sourceDetails: d.sourceDetails ?? null,
    currentBrowser: d.currentBrowser ?? 'Other',
    interests: Array.isArray(d.interests) ? d.interests : [],
    attribution: d.attribution ?? {},
    referralCode: d.referralCode ?? null,
    referredBy: d.referredBy ?? null,
    referralCount: d.referralCount ?? 0,
    status: (d.status as WaitlistStatus) || 'waiting',
    createdAt: toMs(d.createdAt) ?? Date.now(),
    updatedAt: toMs(d.updatedAt) ?? Date.now(),
    inviteSentAt: toMs(d.inviteSentAt),
    joinedAt: toMs(d.joinedAt),
  };
}

export default function AdminWaitlistApp() {
  const preview = isPreviewMode();
  const [authState, setAuthState] = useState<'loading' | 'signed-out' | 'not-team' | 'team'>(preview ? 'team' : 'loading');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [entries, setEntries] = useState<WaitlistRecord[]>([]);
  const [summary, setSummary] = useState<SummaryData>({});
  const [loadErr, setLoadErr] = useState('');

  // filters & sorting
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | WaitlistStatus>('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [browserFilter, setBrowserFilter] = useState('all');
  const [interestFilter, setInterestFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'referrals' | 'email'>('newest');

  const [selected, setSelected] = useState<WaitlistRecord | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  useEffect(() => {
    if (preview) {
      const readLocal = () => {
        try {
          const raw = localStorage.getItem(PREVIEW_KEY);
          const list = (raw ? JSON.parse(raw) : []) as WaitlistRecord[];
          setEntries(list);
          setSummary({
            opened: Math.max(list.length, 1),
            started: Math.max(list.length, 1),
            reachedEmail: list.length,
            submitted: list.length,
            totalSignups: list.length,
          });
        } catch {
          setEntries([]);
        }
      };
      readLocal();
      return;
    }

    const { auth, db } = getFirebaseServices(isEmulatorUrl());
    return onAuthStateChanged(auth, async (u) => {
      if (!u) {
        setAuthState('signed-out');
        setEntries([]);
        return;
      }
      try {
        const teamSnap = await getDoc(doc(db, 'community_team', u.uid));
        setAuthState(teamSnap.exists() ? 'team' : 'not-team');
      } catch {
        setAuthState('not-team');
      }
    });
  }, [preview]);

  useEffect(() => {
    if (preview || authState !== 'team') return;
    const { db } = getFirebaseServices(isEmulatorUrl());
    const unsubList = onSnapshot(
      query(collection(db, 'waitlist'), orderBy('createdAt', 'desc')),
      (snap) => {
        setEntries(snap.docs.map((d) => toRecord(d.id, d.data({ serverTimestamps: 'estimate' }))));
        setLoadErr('');
      },
      (err) => setLoadErr(err.message || 'Unable to load waitlist records.'),
    );
    const unsubSummary = onSnapshot(
      doc(db, 'waitlist_analytics', 'summary'),
      (snap) => {
        if (snap.exists()) setSummary(snap.data() as SummaryData);
      },
      () => {},
    );
    return () => {
      unsubList();
      unsubSummary();
    };
  }, [preview, authState]);

  const signInTeam = async (e: FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthErr('');
    try {
      const { auth } = getFirebaseServices(isEmulatorUrl());
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch {
      setAuthErr('Invalid email or password.');
    } finally {
      setAuthBusy(false);
    }
  };

  const changeStatus = async (entry: WaitlistRecord, next: WaitlistStatus) => {
    if (entry.status === next || updatingId) return;
    setUpdatingId(entry.id);
    try {
      if (preview) {
        const now = Date.now();
        const updated = entries.map((x) => (x.id === entry.id ? {
          ...x,
          status: next,
          updatedAt: now,
          inviteSentAt: next === 'invited' && !x.inviteSentAt ? now : x.inviteSentAt,
          joinedAt: next === 'joined' && !x.joinedAt ? now : x.joinedAt,
        } : x));
        localStorage.setItem(PREVIEW_KEY, JSON.stringify(updated));
        setEntries(updated);
        if (selected?.id === entry.id) setSelected(updated.find((x) => x.id === entry.id) ?? null);
        return;
      }

      const { db } = getFirebaseServices(isEmulatorUrl());
      const counterField = (s: WaitlistStatus) => (s === 'invited' ? 'invitedCount' : s === 'joined' ? 'activatedCount' : 'waitingCount');
      const entryPatch = {
        status: next,
        updatedAt: serverTimestamp(),
        ...(next === 'invited' && !entry.inviteSentAt ? { inviteSentAt: serverTimestamp() } : {}),
        ...(next === 'joined' && !entry.joinedAt ? { joinedAt: serverTimestamp() } : {}),
      };
      const b = writeBatch(db);
      b.update(doc(db, 'waitlist', entry.id), entryPatch);
      b.update(doc(db, 'waitlist_analytics', 'summary'), {
        [counterField(entry.status)]: increment(-1),
        [counterField(next)]: increment(1),
        updatedAt: serverTimestamp(),
      });
      try {
        await b.commit();
      } catch {
        await updateDoc(doc(db, 'waitlist', entry.id), entryPatch);
      }
      if (next === 'invited') void trackAnalyticsEvent('waitlist_invited', { source: entry.source });
      if (next === 'joined') void trackAnalyticsEvent('waitlist_activated', { source: entry.source });
      if (selected?.id === entry.id) {
        setSelected({
          ...entry,
          status: next,
          updatedAt: Date.now(),
          inviteSentAt: next === 'invited' && !entry.inviteSentAt ? Date.now() : entry.inviteSentAt,
          joinedAt: next === 'joined' && !entry.joinedAt ? Date.now() : entry.joinedAt,
        });
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const fromMs = fromDate ? Date.parse(`${fromDate}T00:00:00`) : null;
    const toMsEnd = toDate ? Date.parse(`${toDate}T23:59:59.999`) : null;

    return entries
      .filter((e) => statusFilter === 'all' || e.status === statusFilter)
      .filter((e) => sourceFilter === 'all' || e.source === sourceFilter)
      .filter((e) => browserFilter === 'all' || e.currentBrowser === browserFilter)
      .filter((e) => interestFilter === 'all' || e.interests.includes(interestFilter))
      .filter((e) => (fromMs ? e.createdAt >= fromMs : true) && (toMsEnd ? e.createdAt <= toMsEnd : true))
      .filter((e) => {
        if (!needle) return true;
        return [
          e.email,
          e.name ?? '',
          e.source,
          e.sourceDetails ?? '',
          e.referralCode ?? '',
          e.referredBy ?? '',
          e.attribution.utmSource ?? '',
          e.attribution.utmCampaign ?? '',
        ].join(' ').toLowerCase().includes(needle);
      })
      .sort((a, z) => {
        if (sortBy === 'oldest') return a.createdAt - z.createdAt;
        if (sortBy === 'referrals') return z.referralCount - a.referralCount || z.createdAt - a.createdAt;
        if (sortBy === 'email') return a.email.localeCompare(z.email);
        return z.createdAt - a.createdAt;
      });
  }, [entries, q, statusFilter, sourceFilter, browserFilter, interestFilter, fromDate, toDate, sortBy]);

  const metrics = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const weekAgo = Date.now() - 7 * 864e5;
    const twoWeeksAgo = Date.now() - 14 * 864e5;

    const total = entries.length;
    const today = entries.filter((e) => e.createdAt >= startOfToday).length;
    const thisWeek = entries.filter((e) => e.createdAt >= weekAgo).length;
    const prevWeek = entries.filter((e) => e.createdAt >= twoWeeksAgo && e.createdAt < weekAgo).length;
    const invited = entries.filter((e) => e.status === 'invited' || e.status === 'joined').length;
    const joined = entries.filter((e) => e.status === 'joined').length;
    const weekDelta = prevWeek > 0 ? Math.round(((thisWeek - prevWeek) / prevWeek) * 100) : null;

    const countBy = (keys: readonly string[], pick: (e: WaitlistRecord) => string[]) => {
      const m = new Map<string, number>();
      keys.forEach((k) => m.set(k, 0));
      for (const e of entries) {
        for (const v of pick(e)) m.set(v, (m.get(v) ?? 0) + 1);
      }
      return [...m.entries()].sort((a, b) => b[1] - a[1]);
    };

    const daily: { label: string; count: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(startOfToday - i * 864e5);
      const dayStart = d.getTime();
      const dayEnd = dayStart + 864e5;
      const c = entries.filter((e) => e.createdAt >= dayStart && e.createdAt < dayEnd).length;
      daily.push({ label: String(d.getDate()), count: c });
    }

    const utmMap = new Map<string, number>();
    for (const e of entries) {
      if (e.attribution.utmSource) {
        utmMap.set(e.attribution.utmSource, (utmMap.get(e.attribution.utmSource) ?? 0) + 1);
      }
    }
    const utmSources = [...utmMap.entries()].sort((a, b) => b[1] - a[1]);

    return {
      total,
      today,
      thisWeek,
      weekDelta,
      invited,
      joined,
      sources: countBy(SOURCE_OPTIONS, (e) => [e.source]),
      utmSources,
      browsers: countBy(BROWSER_OPTIONS, (e) => [e.currentBrowser]),
      interests: countBy(INTEREST_OPTIONS, (e) => e.interests),
      daily,
      maxDaily: Math.max(1, ...daily.map((d) => d.count)),
    };
  }, [entries]);

  const exportCsv = () => {
    const header = [
      'Email', 'Name', 'Status', 'Source', 'Source Details', 'Browser', 'Interests',
      'UTM Source', 'UTM Medium', 'UTM Campaign', 'Referrer', 'Landing Page',
      'Referral Code', 'Referred By', 'Referrals', 'Created At', 'Invited At', 'Joined At',
    ];
    const rows = filtered.map((e) => [
      e.email, e.name ?? '', e.status, e.source, e.sourceDetails ?? '', e.currentBrowser, e.interests.join('; '),
      e.attribution.utmSource ?? '', e.attribution.utmMedium ?? '', e.attribution.utmCampaign ?? '',
      e.attribution.referrer ?? '', e.attribution.landingPage ?? '',
      e.referralCode ?? '', e.referredBy ?? '', e.referralCount,
      new Date(e.createdAt).toISOString(),
      e.inviteSentAt ? new Date(e.inviteSentAt).toISOString() : '',
      e.joinedAt ? new Date(e.joinedAt).toISOString() : '',
    ].map(csvEscape).join(','));
    const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `anti-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const funnel = [
    ['Opened waitlist', summary.opened ?? metrics.total],
    ['Started questions', summary.started ?? metrics.total],
    ['Reached email step', summary.reachedEmail ?? metrics.total],
    ['Submitted', summary.submitted ?? metrics.total],
    ['Invited', metrics.invited],
    ['Joined Anti', metrics.joined],
  ] as [string, number][];
  const funnelMax = Math.max(1, ...funnel.map(([, v]) => v));

  return (
    <div className="aw">
      <header className="aw-head">
        <a className="an-logo" href={site}><Logo />Anti</a>
        <span className="aw-crumb">Waitlist admin</span>
        <div className="aw-head-end">
          <a className="an-btn ghost sm" href={`${site}community/#/admin`}>Community board</a>
          <ThemeToggle />
          {!preview && authState === 'team' && (
            <button type="button" className="an-btn ghost sm" onClick={() => signOut(getFirebaseServices(isEmulatorUrl()).auth)}>Sign out</button>
          )}
        </div>
      </header>

      <main className="aw-main">
        {authState === 'loading' && <p className="aw-empty">Checking team permissions…</p>}

        {authState === 'signed-out' && (
          <section className="aw-gate">
            <h1>Team sign in</h1>
            <p>Sign in with your Anti team account to view waitlist signups, attribution metrics, and invitation statuses.</p>
            <form onSubmit={signInTeam}>
              <label className="aw-field"><span>Email</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
              <label className="aw-field"><span>Password</span><input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
              {authErr && <p className="aw-err" role="alert">{authErr}</p>}
              <button type="submit" className="an-btn dark sm" disabled={authBusy}>{authBusy ? 'Signing in…' : 'Sign in'}</button>
            </form>
          </section>
        )}

        {authState === 'not-team' && (
          <section className="aw-gate">
            <h1>Access restricted</h1>
            <p>Your account is signed in, but doesn't have Anti team permissions for the waitlist dashboard.</p>
            <div className="aw-top-actions">
              <button type="button" className="an-btn ghost sm" onClick={() => signOut(getFirebaseServices(isEmulatorUrl()).auth)}>Sign out</button>
              <a className="an-btn dark sm" href={site}>Back to Anti</a>
            </div>
          </section>
        )}

        {authState === 'team' && (
          <>
            <div className="aw-top">
              <div>
                <h1>Waitlist overview</h1>
                <p>{preview ? 'Preview storage (local browser).' : 'Live waitlist signups, attribution, and conversion metrics.'}</p>
              </div>
              <div className="aw-top-actions">
                <a className="an-btn ghost sm" href={`${site}waitlist/${preview ? '?preview' : ''}`}>Open waitlist</a>
                <button type="button" className="an-btn dark sm" onClick={exportCsv} disabled={filtered.length === 0}>Export CSV ({filtered.length})</button>
              </div>
            </div>

            {loadErr && <p className="aw-err" role="alert">{loadErr}</p>}

            <dl className="aw-kpis">
              <div className="aw-kpi">
                <dt>Total signups</dt>
                <dd>{metrics.total}</dd>
                <small>{metrics.weekDelta !== null ? `${metrics.weekDelta >= 0 ? '+' : ''}${metrics.weekDelta}% vs last week` : `${metrics.thisWeek} this week`}</small>
              </div>
              <div className="aw-kpi">
                <dt>Today's signups</dt>
                <dd>{metrics.today}</dd>
                <small>Since midnight</small>
              </div>
              <div className="aw-kpi">
                <dt>This week</dt>
                <dd>{metrics.thisWeek}</dd>
                <small>Last 7 days</small>
              </div>
              <div className="aw-kpi">
                <dt>Invited</dt>
                <dd>{metrics.invited}</dd>
                <small>{metrics.total ? `${((metrics.invited / metrics.total) * 100).toFixed(1)}% of list` : '0% of list'}</small>
              </div>
              <div className="aw-kpi">
                <dt>Joined Anti</dt>
                <dd>{metrics.joined}</dd>
                <small>{metrics.invited ? `${Math.round((metrics.joined / metrics.invited) * 100)}% of invited` : 'Activation'}</small>
              </div>
            </dl>

            <div className="aw-panels">
              <section className="aw-card" aria-label="Signups over the last 14 days">
                <h2>Daily signups (14 days)</h2>
                <div className="aw-chart">
                  {metrics.daily.map((d, i) => (
                    <div key={i} className="aw-bar-col" title={`${d.count} signups`}>
                      <div className="aw-bar" style={{ height: `${Math.max(4, Math.round((d.count / metrics.maxDaily) * 100))}%`, opacity: d.count ? 1 : 0.2 }} />
                      <span>{d.label}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="aw-card" aria-label="Conversion funnel">
                <h2>Conversion funnel</h2>
                <div className="aw-bars">
                  {funnel.map(([label, count]) => (
                    <div key={label} className="aw-barrow">
                      <div className="aw-barhead">
                        <b>{label}</b>
                        <span>{count} ({Math.round((count / funnelMax) * 100)}%)</span>
                      </div>
                      <div className="aw-track"><div className="aw-fill" style={{ width: `${Math.round((count / funnelMax) * 100)}%` }} /></div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="aw-panels-3">
              {([
                ['Where people found us', metrics.sources, metrics.total],
                ['Automatic UTM sources', metrics.utmSources, metrics.total],
                ['Current browsers', metrics.browsers, metrics.total],
                ['Top interests', metrics.interests, Math.max(1, ...metrics.interests.map(([, n]) => n))],
              ] as [string, [string, number][], number][]).map(([title, rows, denom]) => (
                <section key={title} className="aw-card">
                  <h2>{title}</h2>
                  <div className="aw-bars">
                    {rows.filter(([, n]) => n > 0).slice(0, 7).map(([name, count]) => (
                      <div key={name} className="aw-barrow">
                        <div className="aw-barhead">
                          <b>{name}</b>
                          <span>{count} ({metrics.total ? Math.round((count / Math.max(1, denom)) * 100) : 0}%)</span>
                        </div>
                        <div className="aw-track"><div className="aw-fill" style={{ width: `${Math.round((count / Math.max(1, denom)) * 100)}%` }} /></div>
                      </div>
                    ))}
                    {rows.every(([, n]) => n === 0) && <p className="aw-subcell">No signups recorded yet.</p>}
                  </div>
                </section>
              ))}
            </div>

            <section className="aw-card" aria-label="Waitlist signups">
              <div className="aw-filters">
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search email, name, UTM, referral code…" aria-label="Search signups" />
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} aria-label="Filter by status">
                  <option value="all">All statuses</option>
                  <option value="waiting">Waiting</option>
                  <option value="invited">Invited</option>
                  <option value="joined">Joined</option>
                </select>
                <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} aria-label="Filter by source">
                  <option value="all">All sources</option>
                  {SOURCE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <select value={browserFilter} onChange={(e) => setBrowserFilter(e.target.value)} aria-label="Filter by browser">
                  <option value="all">All browsers</option>
                  {BROWSER_OPTIONS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                <select value={interestFilter} onChange={(e) => setInterestFilter(e.target.value)} aria-label="Filter by interest">
                  <option value="all">All interests</option>
                  {INTEREST_OPTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
                </select>
                <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} aria-label="From date" />
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} aria-label="Sort signups">
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="referrals">Most referrals</option>
                  <option value="email">Email A–Z</option>
                </select>
              </div>
              {toDate || fromDate ? (
                <div className="aw-top-actions">
                  <label className="aw-subcell">To: <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} /></label>
                  <button type="button" className="cm-link" onClick={() => { setFromDate(''); setToDate(''); }}>Clear dates</button>
                </div>
              ) : null}

              <div className="aw-table-wrap">
                {filtered.length === 0 ? (
                  <p className="aw-empty">No waitlist signups match these filters.</p>
                ) : (
                  <table className="aw-table">
                    <thead>
                      <tr>
                        <th>Email</th>
                        <th>Source</th>
                        <th>Browser</th>
                        <th>Interests</th>
                        <th>Referrals</th>
                        <th>Signed up</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((entry) => (
                        <tr key={entry.id} onClick={() => setSelected(entry)}>
                          <td>
                            <div className="aw-email">{entry.email}</div>
                            {entry.name && <div className="aw-subcell">{entry.name}</div>}
                          </td>
                          <td>
                            <div>{entry.source}</div>
                            {entry.attribution.utmSource && <div className="aw-subcell">utm: {entry.attribution.utmSource}</div>}
                          </td>
                          <td>{entry.currentBrowser}</td>
                          <td>
                            <div className="aw-chips">
                              {entry.interests.slice(0, 2).map((i) => <span key={i} className="aw-chip">{i}</span>)}
                              {entry.interests.length > 2 && <span className="aw-chip">+{entry.interests.length - 2}</span>}
                            </div>
                          </td>
                          <td>
                            <div>{entry.referralCount}</div>
                            {entry.referredBy && <div className="aw-subcell">via {entry.referredBy}</div>}
                          </td>
                          <td>{fmtDate(entry.createdAt)}</td>
                          <td onClick={(ev) => ev.stopPropagation()}>
                            <span className={`aw-status ${entry.status}`}>{entry.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      {selected && (
        <div className="aw-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
          <div className="aw-modal" role="dialog" aria-modal="true" aria-label={selected.email}>
            <button type="button" className="aw-close" aria-label="Close" onClick={() => setSelected(null)}>✕</button>
            <div>
              <h2>{selected.email}</h2>
              {selected.name && <p className="aw-subcell">{selected.name}</p>}
            </div>

            <dl className="aw-dl">
              <dt>Status</dt><dd><span className={`aw-status ${selected.status}`}>{selected.status}</span></dd>
              <dt>Source</dt><dd>{selected.source}{selected.sourceDetails ? ` — ${selected.sourceDetails}` : ''}</dd>
              <dt>Current browser</dt><dd>{selected.currentBrowser}</dd>
              <dt>Interests</dt><dd>{selected.interests.join(', ')}</dd>
              <dt>Referral code</dt><dd>{selected.referralCode ?? '—'} ({selected.referralCount} referrals)</dd>
              <dt>Referred by</dt><dd>{selected.referredBy ?? '—'}</dd>
              <dt>UTM attribution</dt>
              <dd>
                {[selected.attribution.utmSource, selected.attribution.utmMedium, selected.attribution.utmCampaign, selected.attribution.utmContent]
                  .filter(Boolean).join(' · ') || 'None'}
              </dd>
              <dt>Referrer</dt><dd>{selected.attribution.referrer || 'Direct'}</dd>
              <dt>Landing page</dt><dd>{selected.attribution.landingPage || '/'}</dd>
              <dt>Signed up</dt><dd>{fmtDateTime(selected.createdAt)}</dd>
              <dt>Invite recorded</dt><dd>{fmtDateTime(selected.inviteSentAt)}</dd>
              <dt>Activated</dt><dd>{fmtDateTime(selected.joinedAt)}</dd>
            </dl>

            <div className="aw-modal-actions">
              <button type="button" className="an-btn dark sm" disabled={updatingId === selected.id || selected.status === 'invited'} onClick={() => changeStatus(selected, 'invited')}>
                Mark as invited
              </button>
              <button type="button" className="an-btn ghost sm" disabled={updatingId === selected.id || selected.status === 'joined'} onClick={() => changeStatus(selected, 'joined')}>
                Mark as joined
              </button>
              {selected.status !== 'waiting' && (
                <button type="button" className="an-btn ghost sm" disabled={updatingId === selected.id} onClick={() => changeStatus(selected, 'waiting')}>
                  Reset to waiting
                </button>
              )}
            </div>
            <p className="aw-subcell">Status changes record timestamps in Firestore. No email is sent until an email provider is connected.</p>
          </div>
        </div>
      )}
    </div>
  );
}
