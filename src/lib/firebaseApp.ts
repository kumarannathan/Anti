// The Firebase app on its own: config, analytics, App Check and endpoints. Pages that only call the waitlist API import
// this, so they don't download auth and the database (lib/firebase.ts has those).
import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import type { Analytics } from 'firebase/analytics';
import type { AppCheck } from 'firebase/app-check';

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCQqTzxWhqQAzE3Y3ektw3BlfWEWpKVkSU',
  authDomain: 'anti-b9229.firebaseapp.com',
  projectId: 'anti-b9229',
  ...(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ? { measurementId: String(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID) } : {}),
};

let cachedApp: FirebaseApp | null = null;
let cachedAppCheck: AppCheck | null = null;
let analyticsPromise: Promise<Analytics | null> | null = null;

export function isEmulatorUrl(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).has('emulator');
}

export function getFirebaseApp(useEmulator = isEmulatorUrl()): FirebaseApp {
  cachedApp ??= getApps()[0] ?? initializeApp(useEmulator ? { ...FIREBASE_CONFIG, projectId: 'demo-anti' } : FIREBASE_CONFIG);
  return cachedApp;
}

/** Initializes Firebase App Check when a reCAPTCHA v3 site key is configured and returns a fresh token if active. */
export async function getOptionalAppCheckToken(): Promise<string | null> {
  const key = import.meta.env.VITE_FIREBASE_APPCHECK_KEY;
  if (!key || typeof window === 'undefined' || isEmulatorUrl()) return null;
  try {
    const { getToken: getAppCheckToken, initializeAppCheck, ReCaptchaV3Provider } = await import('firebase/app-check');
    if (!cachedAppCheck) {
      cachedAppCheck = initializeAppCheck(getFirebaseApp(false), {
        provider: new ReCaptchaV3Provider(String(key)),
        isTokenAutoRefreshEnabled: true,
      });
    }
    const res = await getAppCheckToken(cachedAppCheck, false);
    return res.token || null;
  } catch {
    return null;
  }
}

const PII_KEYS = new Set(['email', 'normalizedemail', 'name', 'firstname', 'lastname', 'ip']);

/** Logs a Firebase Analytics event when measurement is configured, stripping any accidental PII keys. */
export async function trackAnalyticsEvent(eventName: string, params: Record<string, string | number | boolean> = {}): Promise<void> {
  if (typeof window === 'undefined' || isEmulatorUrl() || !('measurementId' in FIREBASE_CONFIG)) return;
  try {
    const { getAnalytics, isSupported, logEvent } = await import('firebase/analytics');
    analyticsPromise ??= isSupported().then((ok) => (ok ? getAnalytics(getFirebaseApp(false)) : null)).catch(() => null);
    const analytics = await analyticsPromise;
    if (!analytics) return;
    const clean: Record<string, string | number | boolean> = {};
    for (const [k, v] of Object.entries(params)) {
      if (!PII_KEYS.has(k.toLowerCase())) clean[k] = v;
    }
    logEvent(analytics, eventName, clean);
  } catch {
    /* Analytics blocked or unsupported in this browser */
  }
}

export function getWaitlistEndpoints(useEmulator = isEmulatorUrl()): string[] {
  if (useEmulator) {
    return ['http://127.0.0.1:5001/demo-anti/us-central1/waitlistApi'];
  }
  const custom = import.meta.env.VITE_WAITLIST_API_URL ? [String(import.meta.env.VITE_WAITLIST_API_URL).replace(/\/$/, '')] : [];
  return [...custom, '/api/waitlist', 'https://us-central1-anti-b9229.cloudfunctions.net/waitlistApi'];
}
