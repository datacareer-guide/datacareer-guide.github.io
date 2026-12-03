/**
 * Consent Mode v2 + Google Tag Manager.
 *
 * GTM container `GTM-M5J5H4R` is only ever loaded after consent defaults are
 * installed. `buildConsentInitScript()` is the inline `<head>` snippet: it sets
 * every storage category to `denied`, restores a saved choice, and only then
 * lets GTM load. No event payload may carry PII — route, locale and content
 * slug only.
 */

export const GTM_ID = 'GTM-M5J5H4R';

export const CONSENT_STORAGE_KEY = 'dcg:consent:v1';

export interface ConsentPreferences {
  necessary: true;
  analytics: boolean;
  targeting: boolean;
  updatedAt: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __dcgGtmLoaded?: boolean;
  }
}

export function defaultConsent(): ConsentPreferences {
  return { necessary: true, analytics: false, targeting: false, updatedAt: '' };
}

function coercePreferences(value: unknown): ConsentPreferences | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (typeof record.analytics !== 'boolean' || typeof record.targeting !== 'boolean') return null;
  return {
    necessary: true,
    analytics: record.analytics,
    targeting: record.targeting,
    updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : '',
  };
}

/** Reads the saved choice; `null` means the visitor has not decided yet. */
export function readStoredConsent(): ConsentPreferences | null {
  try {
    if (typeof window === 'undefined' || window.localStorage === undefined) return null;
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (raw === null || raw === '') return null;
    return coercePreferences(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeStoredConsent(prefs: ConsentPreferences): void {
  const preferences: ConsentPreferences = {
    necessary: true,
    analytics: prefs.analytics === true,
    targeting: prefs.targeting === true,
    updatedAt: prefs.updatedAt !== '' ? prefs.updatedAt : new Date().toISOString(),
  };
  try {
    if (typeof window === 'undefined' || window.localStorage === undefined) return;
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // Private mode or quota: consent still applies for this page view.
  }
}

/**
 * Sends the choice to GTM: a Consent Mode `update` plus one data-layer event
 * carrying booleans only.
 */
export function applyConsent(prefs: ConsentPreferences): void {
  if (typeof window === 'undefined') return;
  const w = window;
  w.dataLayer = w.dataLayer ?? [];

  const analytics = prefs.analytics ? 'granted' : 'denied';
  const targeting = prefs.targeting ? 'granted' : 'denied';
  const update = {
    analytics_storage: analytics,
    ad_storage: targeting,
    ad_user_data: targeting,
    ad_personalization: targeting,
  };

  if (typeof w.gtag === 'function') {
    w.gtag('consent', 'update', update);
  } else {
    // The inline snippet always installs `gtag`; this keeps the function total.
    w.dataLayer.push(['consent', 'update', update]);
  }

  w.dataLayer.push({
    event: 'consent_update',
    consent_analytics: prefs.analytics,
    consent_targeting: prefs.targeting,
  });
}

const DENIED_STORAGE = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
} as const;

/**
 * Inline `<head>` script: denied defaults, restore the saved choice, then let
 * GTM read the state it should start from. Safe without JS storage access.
 */
export function buildConsentInitScript(): string {
  return [
    '(function(w){',
    'try{',
    'w.dataLayer=w.dataLayer||[];',
    'function gtag(){w.dataLayer.push(arguments);}',
    'w.gtag=w.gtag||gtag;',
    `gtag('consent','default',${JSON.stringify({ ...DENIED_STORAGE, wait_for_update: 500 })});`,
    `var raw=null;try{raw=w.localStorage.getItem(${JSON.stringify(CONSENT_STORAGE_KEY)});}catch(e){}`,
    'if(raw){try{',
    'var p=JSON.parse(raw);',
    `var analytics=p&&p.analytics?'granted':'denied';`,
    `var targeting=p&&p.targeting?'granted':'denied';`,
    "gtag('consent','update',{analytics_storage:analytics,ad_storage:targeting,ad_user_data:targeting,ad_personalization:targeting});",
    '}catch(e){}}',
    '}catch(e){}',
    '})(window);',
  ].join('\n');
}

/**
 * Injects the GTM container once. Re-applies any saved consent first so a
 * returning visitor never sends a denied-default hit.
 */
export function loadGtmOnce(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const w = window;
  if (w.__dcgGtmLoaded === true) return;

  const existing = document.querySelector(`script[data-dcg-gtm="${GTM_ID}"]`);
  if (existing !== null) {
    w.__dcgGtmLoaded = true;
    return;
  }

  const stored = readStoredConsent();
  if (stored !== null) applyConsent(stored);

  w.dataLayer = w.dataLayer ?? [];
  w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  script.dataset.dcgGtm = GTM_ID;
  document.head.appendChild(script);

  w.__dcgGtmLoaded = true;
}
