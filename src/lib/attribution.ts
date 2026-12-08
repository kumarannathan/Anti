// Captures initial acquisition attribution and referral code on first site visit and preserves it across navigation.

export interface InitialAttribution {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  referrer?: string;
  landingPage?: string;
  referredBy?: string;
  capturedAt: number;
}

const STORAGE_KEY = 'anti-initial-attribution-v1';

const clean = (v: string | null | undefined, max = 160): string | undefined => {
  if (!v) return undefined;
  const s = v.trim().slice(0, max);
  return s || undefined;
};

const cleanRefCode = (v: string | null | undefined): string | undefined => {
  if (!v) return undefined;
  const s = v.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
  return s.length >= 4 ? s : undefined;
};

/** Records initial UTM/referrer/landing/referral data once per visitor without overwriting on later page views. */
export function captureAttribution(): InitialAttribution {
  if (typeof window === 'undefined') return { capturedAt: Date.now() };
  try {
    const existingRaw = localStorage.getItem(STORAGE_KEY);
    if (existingRaw) {
      const parsed = JSON.parse(existingRaw) as InitialAttribution;
      if (parsed && typeof parsed === 'object' && parsed.capturedAt) return parsed;
    }
  } catch {
    /* ignore malformed storage */
  }

  const params = new URLSearchParams(window.location.search);
  const extReferrer = (() => {
    try {
      if (!document.referrer) return undefined;
      const u = new URL(document.referrer);
      if (u.origin === window.location.origin) return undefined;
      return clean(document.referrer, 300);
    } catch {
      return clean(document.referrer, 300);
    }
  })();

  const data: InitialAttribution = {
    ...(clean(params.get('utm_source'), 100) ? { utmSource: clean(params.get('utm_source'), 100) } : {}),
    ...(clean(params.get('utm_medium'), 100) ? { utmMedium: clean(params.get('utm_medium'), 100) } : {}),
    ...(clean(params.get('utm_campaign'), 120) ? { utmCampaign: clean(params.get('utm_campaign'), 120) } : {}),
    ...(clean(params.get('utm_content'), 120) ? { utmContent: clean(params.get('utm_content'), 120) } : {}),
    ...(extReferrer ? { referrer: extReferrer } : {}),
    landingPage: clean(`${window.location.pathname}${window.location.search}`, 240) ?? '/',
    ...(cleanRefCode(params.get('ref')) ? { referredBy: cleanRefCode(params.get('ref')) } : {}),
    capturedAt: Date.now(),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable in private contexts; still returns in-memory attribution */
  }
  return data;
}

export function getStoredAttribution(): InitialAttribution {
  return captureAttribution();
}
