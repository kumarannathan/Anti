import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Logo } from '../components/Icons';
import { isDark, setTheme, useTheme } from '../lib/theme';
import {
  BROWSER_OPTIONS,
  INTEREST_OPTIONS,
  SOURCE_OPTIONS,
  isPreviewMode,
  submitWaitlist,
  trackWaitlistStep,
} from './waitlistApi';

const TOTAL_STEPS = 5;
const site = typeof window !== 'undefined' && window.location.pathname.endsWith('/waitlist') ? './' : `${import.meta.env.BASE_URL}../`;

const EASE = [0.22, 1, 0.36, 1] as const;

function ThemeToggle() {
  useTheme();
  return (
    <button type="button" className="an-round" aria-label="Switch light or dark" onClick={() => setTheme(isDark() ? 'light' : 'dark')}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M10 3.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" /></svg>
    </button>
  );
}

const CheckIcon = () => (
  <svg className="wl-check-ico" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M5 10.5l3.2 3.2L15 6.8" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function WaitlistApp() {
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState(1);
  const [source, setSource] = useState('');
  const [sourceDetails, setSourceDetails] = useState('');
  const [browser, setBrowser] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ duplicate: boolean; referralCode: string | null } | null>(null);
  const [copied, setCopied] = useState(false);

  const startedRef = useRef(false);
  const submittedRef = useRef(false);
  const stepRef = useRef(1);
  stepRef.current = step;
  const advanceTimer = useRef<number | null>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const detailsInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    trackWaitlistStep('waitlist_opened', 1);
    const onHide = () => {
      if (startedRef.current && !submittedRef.current && stepRef.current < 5) {
        trackWaitlistStep('waitlist_abandoned', stepRef.current);
      }
    };
    window.addEventListener('pagehide', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
    };
  }, []);

  const markStarted = useCallback(() => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackWaitlistStep('waitlist_started', 1);
    }
  }, []);

  const goTo = useCallback((next: number) => {
    if (advanceTimer.current) {
      clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
    setError('');
    setDir(next >= stepRef.current ? 1 : -1);
    setStep(next);
  }, []);

  const goNext = useCallback(() => {
    if (step === 1) {
      if (!source) { setError('Choose one option to continue.'); return; }
      trackWaitlistStep('waitlist_step_completed', 1, { source });
      goTo(2);
    } else if (step === 2) {
      if (!browser) { setError('Choose your current browser to continue.'); return; }
      trackWaitlistStep('waitlist_step_completed', 2, { browser });
      goTo(3);
    } else if (step === 3) {
      if (interests.length === 0) { setError('Pick at least one thing you are excited about.'); return; }
      trackWaitlistStep('waitlist_step_completed', 3, { interests_count: interests.length });
      goTo(4);
    }
  }, [step, source, browser, interests.length, goTo]);

  const goBack = useCallback(() => {
    if (step > 1 && step < 5 && !busy) {
      goTo(step - 1);
    }
  }, [step, busy, goTo]);

  const pickSource = (val: string) => {
    markStarted();
    setSource(val);
    setError('');
    if (val === 'Other' || val === 'Another website') {
      window.setTimeout(() => detailsInputRef.current?.focus(), 60);
      return;
    }
    setSourceDetails('');
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      trackWaitlistStep('waitlist_step_completed', 1, { source: val });
      goTo(2);
    }, 210);
  };

  const pickBrowser = (val: string) => {
    markStarted();
    setBrowser(val);
    setError('');
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      trackWaitlistStep('waitlist_step_completed', 2, { browser: val });
      goTo(3);
    }, 210);
  };

  const toggleInterest = (val: string) => {
    markStarted();
    setError('');
    setInterests((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
  };

  const submitForm = async (e?: FormEvent) => {
    e?.preventDefault();
    if (busy) return;
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      emailInputRef.current?.focus();
      return;
    }

    setBusy(true);
    setError('');
    try {
      const res = await submitWaitlist({
        email: trimmedEmail,
        name: name.trim() || undefined,
        source,
        sourceDetails: sourceDetails.trim() || undefined,
        currentBrowser: browser,
        interests,
        website: honeypot || undefined,
      });
      submittedRef.current = true;
      trackWaitlistStep('waitlist_step_completed', 4);
      setDone({ duplicate: res.duplicate, referralCode: res.referralCode });
      goTo(5);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (step >= 5 || busy) return;
      const target = e.target as HTMLElement | null;
      const inTextInput = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

      if (e.key === 'ArrowLeft' && !inTextInput && step > 1) {
        e.preventDefault();
        goBack();
        return;
      }

      if (e.key === 'Enter' && !e.shiftKey) {
        if (step === 1 && source && !inTextInput) {
          e.preventDefault();
          goNext();
        } else if (step === 1 && inTextInput && target === detailsInputRef.current) {
          e.preventDefault();
          goNext();
        } else if (step === 2 && browser) {
          e.preventDefault();
          goNext();
        } else if (step === 3 && interests.length > 0) {
          e.preventDefault();
          goNext();
        }
        return;
      }

      if (!inTextInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const idx = /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : e.key === '0' ? 9 : -1;
        if (idx >= 0) {
          if (step === 1 && SOURCE_OPTIONS[idx]) {
            e.preventDefault();
            pickSource(SOURCE_OPTIONS[idx]);
          } else if (step === 2 && BROWSER_OPTIONS[idx]) {
            e.preventDefault();
            pickBrowser(BROWSER_OPTIONS[idx]);
          } else if (step === 3 && INTEREST_OPTIONS[idx]) {
            e.preventDefault();
            toggleInterest(INTEREST_OPTIONS[idx]);
          }
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, busy, source, browser, interests, goBack, goNext]);

  const referralUrl = useMemo(() => {
    if (!done?.referralCode || typeof window === 'undefined') return '';
    try {
      const rootUrl = new URL(site, window.location.href);
      rootUrl.search = `?ref=${done.referralCode}`;
      rootUrl.hash = '';
      return rootUrl.toString();
    } catch {
      return `${window.location.origin}/?ref=${done.referralCode}`;
    }
  }, [done?.referralCode]);

  const copyReferral = async () => {
    if (!referralUrl) return;
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* fallback: user can select text directly */
    }
  };

  const shareReferral = async () => {
    if (!referralUrl) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Anti — a calm little browser for Mac',
          text: 'Join me on the Anti browser waitlist.',
          url: referralUrl,
        });
        return;
      } catch {
        /* fallback to copy */
      }
    }
    await copyReferral();
  };

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);
  const needsDetails = source === 'Other' || source === 'Another website';

  return (
    <MotionConfig reducedMotion="user">
      <div className="wl">
        <div className="wl-progress-track" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={TOTAL_STEPS} aria-label="Waitlist progress">
          <div className="wl-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <header className="wl-head">
          <a className="an-logo" href={site}><Logo />Anti</a>
          <div className="wl-head-end">
            {isPreviewMode() && <span className="wl-preview-pill">Preview mode</span>}
            <span className="wl-step-tag">WAITLIST · 0{step} / 0{TOTAL_STEPS}</span>
            <ThemeToggle />
          </div>
        </header>

        <main className="wl-stage">
          <div className="wl-card">
            <AnimatePresence mode="wait" initial={false}>
              {step === 1 && (
                <motion.section
                  key="step-1"
                  className="wl-qbox"
                  aria-labelledby="wl-q1"
                  initial={{ opacity: 0, y: dir * 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: dir * -18 }}
                  transition={{ duration: 0.34, ease: EASE }}
                >
                  <span className="wl-eyebrow">Question 1 of 4</span>
                  <h1 id="wl-q1">Where did you first hear about <em>Anti?</em></h1>
                  <p className="wl-sub">Choose the one that best describes how you found us.</p>

                  <div className="wl-opts" role="radiogroup" aria-labelledby="wl-q1">
                    {SOURCE_OPTIONS.map((opt, idx) => {
                      const selected = source === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          className={`wl-opt${selected ? ' on' : ''}`}
                          onClick={() => pickSource(opt)}
                        >
                          <span className="wl-key" aria-hidden="true">{idx === 9 ? 0 : idx + 1}</span>
                          <span className="wl-opt-label">{opt}</span>
                          <CheckIcon />
                        </button>
                      );
                    })}
                  </div>

                  {needsDetails && (
                    <label className="wl-field">
                      <span>Care to share where? <em>(optional)</em></span>
                      <input
                        ref={detailsInputRef}
                        className="wl-input"
                        type="text"
                        maxLength={200}
                        value={sourceDetails}
                        onChange={(e) => setSourceDetails(e.target.value)}
                        placeholder={source === 'Another website' ? 'Blog, newsletter, or link…' : 'Tell us briefly…'}
                      />
                    </label>
                  )}

                  {error && <p className="wl-err" role="alert">{error}</p>}

                  <div className="wl-controls">
                    <button type="button" className="an-btn dark sm" onClick={goNext} disabled={!source}>Continue</button>
                    <span className="wl-hint">Press <kbd>Enter ↵</kbd> to continue</span>
                  </div>
                </motion.section>
              )}

              {step === 2 && (
                <motion.section
                  key="step-2"
                  className="wl-qbox"
                  aria-labelledby="wl-q2"
                  initial={{ opacity: 0, y: dir * 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: dir * -18 }}
                  transition={{ duration: 0.34, ease: EASE }}
                >
                  <span className="wl-eyebrow">Question 2 of 4</span>
                  <h1 id="wl-q2">What browser are you <em>currently using?</em></h1>
                  <p className="wl-sub">Helps us prioritize importers and migration polish.</p>

                  <div className="wl-opts" role="radiogroup" aria-labelledby="wl-q2">
                    {BROWSER_OPTIONS.map((opt, idx) => {
                      const selected = browser === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          className={`wl-opt${selected ? ' on' : ''}`}
                          onClick={() => pickBrowser(opt)}
                        >
                          <span className="wl-key" aria-hidden="true">{idx + 1}</span>
                          <span className="wl-opt-label">{opt}</span>
                          <CheckIcon />
                        </button>
                      );
                    })}
                  </div>

                  {error && <p className="wl-err" role="alert">{error}</p>}

                  <div className="wl-controls">
                    <button type="button" className="wl-back" onClick={goBack}>
                      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 5l-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      Back
                    </button>
                    <button type="button" className="an-btn dark sm" onClick={goNext} disabled={!browser}>Continue</button>
                    <span className="wl-hint">Press <kbd>←</kbd> to go back</span>
                  </div>
                </motion.section>
              )}

              {step === 3 && (
                <motion.section
                  key="step-3"
                  className="wl-qbox"
                  aria-labelledby="wl-q3"
                  initial={{ opacity: 0, y: dir * 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: dir * -18 }}
                  transition={{ duration: 0.34, ease: EASE }}
                >
                  <span className="wl-eyebrow">Question 3 of 4</span>
                  <h1 id="wl-q3">What are you most <em>excited about?</em></h1>
                  <p className="wl-sub">Pick as many as you like.</p>

                  <div className="wl-opts" role="group" aria-labelledby="wl-q3">
                    {INTEREST_OPTIONS.map((opt, idx) => {
                      const selected = interests.includes(opt);
                      return (
                        <button
                          key={opt}
                          type="button"
                          aria-pressed={selected}
                          className={`wl-opt${selected ? ' on' : ''}`}
                          onClick={() => toggleInterest(opt)}
                        >
                          <span className="wl-key" aria-hidden="true">{idx + 1}</span>
                          <span className="wl-opt-label">{opt}</span>
                          <CheckIcon />
                        </button>
                      );
                    })}
                  </div>

                  {error && <p className="wl-err" role="alert">{error}</p>}

                  <div className="wl-controls">
                    <button type="button" className="wl-back" onClick={goBack}>
                      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 5l-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      Back
                    </button>
                    <button type="button" className="an-btn dark sm" onClick={goNext} disabled={interests.length === 0}>
                      Continue
                    </button>
                    <span className="wl-hint">Press <kbd>Enter ↵</kbd> to continue</span>
                  </div>
                </motion.section>
              )}

              {step === 4 && (
                <motion.form
                  key="step-4"
                  className="wl-qbox"
                  onSubmit={submitForm}
                  aria-labelledby="wl-q4"
                  initial={{ opacity: 0, y: dir * 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: dir * -18 }}
                  transition={{ duration: 0.34, ease: EASE }}
                >
                  <span className="wl-eyebrow">Question 4 of 4</span>
                  <h1 id="wl-q4">Where should we send your <em>invitation?</em></h1>
                  <p className="wl-sub">We send invites in batches as new Mac builds roll out.</p>

                  <input
                    className="wl-hp"
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    aria-hidden="true"
                  />

                  <div className="wl-fields">
                    <label className="wl-field">
                      <span>Email address</span>
                      <input
                        ref={emailInputRef}
                        className="wl-input"
                        type="email"
                        required
                        autoFocus
                        autoComplete="email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setError(''); }}
                        placeholder="you@domain.com"
                      />
                    </label>

                    <label className="wl-field">
                      <span>Name <em>(optional)</em></span>
                      <input
                        className="wl-input"
                        type="text"
                        maxLength={80}
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ada"
                      />
                    </label>
                  </div>

                  <p className="wl-privacy">
                    We only use your email to send your beta invite and track your referral link. No spam, never sold, and you can request deletion anytime.
                  </p>

                  {error && <p className="wl-err" role="alert">{error}</p>}

                  <div className="wl-controls">
                    <button type="button" className="wl-back" onClick={goBack} disabled={busy}>
                      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 5l-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      Back
                    </button>
                    <button type="submit" className="an-btn dark" disabled={busy || !email.trim()}>
                      {busy ? 'Joining waitlist…' : 'Join the waitlist'}
                    </button>
                  </div>
                </motion.form>
              )}

              {step === 5 && done && (
                <motion.section
                  key="step-5"
                  className="wl-done"
                  aria-labelledby="wl-q5"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.58, ease: EASE }}
                >
                  <div className="wl-done-badge" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </div>
                  <h1 id="wl-q5">{done.duplicate ? "You're already on the list!" : "You're on the list!"}</h1>
                  <p className="wl-sub">
                    {done.duplicate
                      ? "We already have your spot saved. We'll email you as soon as your Anti for Mac invite is ready."
                      : `Thanks${name.trim() ? `, ${name.trim()}` : ''}! Your spot is saved and we'll send your Anti for Mac invite soon.`}
                  </p>

                  {referralUrl && (
                    <div className="wl-refbox">
                      <b>Invite friends, move up the list</b>
                      <p>Share your personal link below. Every friend who joins through it counts toward your referrals.</p>
                      <div className="wl-refrow">
                        <span className="wl-refurl" title={referralUrl}>{referralUrl}</span>
                        <button type="button" className="an-btn dark sm" onClick={copyReferral}>{copied ? 'Copied!' : 'Copy link'}</button>
                        <button type="button" className="an-btn ghost sm" onClick={shareReferral}>Share</button>
                      </div>
                    </div>
                  )}

                  <div className="wl-done-links">
                    <a className="an-btn ghost sm" href={site}>Back to Anti</a>
                    <a className="an-btn ghost sm" href={`${site}community/`}>Explore the community</a>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
