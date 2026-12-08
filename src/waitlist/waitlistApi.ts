import { getStoredAttribution, type InitialAttribution } from '../lib/attribution';
import { getOptionalAppCheckToken, getWaitlistEndpoints, trackAnalyticsEvent } from '../lib/firebaseApp';

export const SOURCE_OPTIONS = [
  'X / Twitter',
  'Reddit',
  'YouTube',
  'TikTok',
  'Instagram',
  'Google / Search',
  'Product Hunt',
  'A friend told me',
  'Another website',
  'Other',
] as const;

export const BROWSER_OPTIONS = [
  'Chrome',
  'Arc',
  'Brave',
  'Firefox',
  'Safari',
  'Edge',
  'Vivaldi',
  'Other',
] as const;

export const INTEREST_OPTIONS = [
  'Workspaces',
  'Better tab management',
  'Privacy',
  'Split view',
  'Customization',
  'A better browsing experience',
  'Other',
] as const;

export interface WaitlistSubmitPayload {
  email: string;
  name?: string;
  source: string;
  sourceDetails?: string;
  currentBrowser: string;
  interests: string[];
  attribution: InitialAttribution;
  referredBy?: string;
  website?: string;
}

export interface WaitlistSubmitResult {
  ok: true;
  duplicate: boolean;
  referralCode: string | null;
  status: 'waiting' | 'invited' | 'joined';
}

export const isPreviewMode = (): boolean =>
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('preview');

const PREVIEW_KEY = 'anti-waitlist-preview-v1';

interface PreviewStoreEntry {
  id: string;
  email: string;
  normalizedEmail: string;
  name: string | null;
  source: string;
  sourceDetails: string | null;
  currentBrowser: string;
  interests: string[];
  attribution: Omit<InitialAttribution, 'capturedAt' | 'referredBy'>;
  referralCode: string;
  referredBy: string | null;
  referralCount: number;
  status: 'waiting' | 'invited' | 'joined';
  createdAt: number;
  updatedAt: number;
  inviteSentAt: number | null;
  joinedAt: number | null;
}

function previewSubmit(payload: WaitlistSubmitPayload): WaitlistSubmitResult {
  const norm = payload.email.trim().toLowerCase();
  const raw = localStorage.getItem(PREVIEW_KEY);
  const list: PreviewStoreEntry[] = raw ? JSON.parse(raw) : [];
  const found = list.find((x) => x.normalizedEmail === norm);
  if (found) {
    return { ok: true, duplicate: true, referralCode: found.referralCode, status: found.status };
  }
  const code = Math.random().toString(36).slice(2, 9).toUpperCase();
  const now = Date.now();
  const entry: PreviewStoreEntry = {
    id: `pv_${now}`,
    email: payload.email.trim(),
    normalizedEmail: norm,
    name: payload.name?.trim() || null,
    source: payload.source,
    sourceDetails: payload.sourceDetails?.trim() || null,
    currentBrowser: payload.currentBrowser,
    interests: payload.interests,
    attribution: {
      utmSource: payload.attribution.utmSource,
      utmMedium: payload.attribution.utmMedium,
      utmCampaign: payload.attribution.utmCampaign,
      utmContent: payload.attribution.utmContent,
      referrer: payload.attribution.referrer,
      landingPage: payload.attribution.landingPage,
    },
    referralCode: code,
    referredBy: payload.referredBy || null,
    referralCount: 0,
    status: 'waiting',
    createdAt: now,
    updatedAt: now,
    inviteSentAt: null,
    joinedAt: null,
  };
  if (payload.referredBy) {
    const ref = list.find((x) => x.referralCode === payload.referredBy);
    if (ref) ref.referralCount += 1;
  }
  list.unshift(entry);
  localStorage.setItem(PREVIEW_KEY, JSON.stringify(list));
  return { ok: true, duplicate: false, referralCode: code, status: 'waiting' };
}

async function postToEndpoints(path: string, body: unknown): Promise<Response> {
  const endpoints = getWaitlistEndpoints();
  const appCheck = await getOptionalAppCheckToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (appCheck) headers['X-Firebase-AppCheck'] = appCheck;

  let lastErr: Error | null = null;
  for (const base of endpoints) {
    try {
      const res = await fetch(`${base}${path}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });
      const ct = res.headers.get('content-type') || '';
      if ((res.status === 404 || !ct.includes('application/json')) && base === '/api/waitlist') {
        continue;
      }
      return res;
    } catch (e) {
      lastErr = e instanceof Error ? e : new Error('Network error');
    }
  }
  throw lastErr ?? new Error('Unable to reach the waitlist service. Please check your connection and try again.');
}

export async function submitWaitlist(payload: Omit<WaitlistSubmitPayload, 'attribution' | 'referredBy'>): Promise<WaitlistSubmitResult> {
  const attr = getStoredAttribution();
  const fullPayload: WaitlistSubmitPayload = {
    ...payload,
    attribution: attr,
    referredBy: attr.referredBy,
  };

  if (isPreviewMode()) {
    await new Promise((r) => setTimeout(r, 320));
    const res = previewSubmit(fullPayload);
    await trackAnalyticsEvent('waitlist_submitted', {
      source: payload.source,
      browser: payload.currentBrowser,
      interests_count: payload.interests.length,
      duplicate: res.duplicate,
    });
    return res;
  }

  const res = await postToEndpoints('/submit', fullPayload);
  const json = await res.json().catch(() => null) as (WaitlistSubmitResult & { error?: string }) | null;
  if (!res.ok || !json?.ok) {
    throw new Error(json?.error || 'Could not save your waitlist entry. Please try again.');
  }

  await trackAnalyticsEvent('waitlist_submitted', {
    source: payload.source,
    browser: payload.currentBrowser,
    interests_count: payload.interests.length,
    duplicate: json.duplicate,
  });
  return json;
}

export function trackWaitlistStep(
  event: 'waitlist_opened' | 'waitlist_started' | 'waitlist_step_completed' | 'waitlist_abandoned',
  step?: number,
  extra: Record<string, string | number | boolean> = {},
): void {
  void trackAnalyticsEvent(event, { ...(step ? { step } : {}), ...extra });
  if (isPreviewMode()) return;

  const body = JSON.stringify({ event, ...(step ? { step } : {}) });
  if (event === 'waitlist_abandoned' && typeof navigator !== 'undefined' && navigator.sendBeacon) {
    const endpoint = getWaitlistEndpoints()[0];
    try {
      navigator.sendBeacon(`${endpoint}/event`, new Blob([body], { type: 'text/plain;charset=UTF-8' }));
      return;
    } catch {
      /* fallback to fetch below */
    }
  }
  void postToEndpoints('/event', { event, ...(step ? { step } : {}) }).catch(() => {});
}
