/** Marketing analytics are optional; never pass vehicle or contact data to fbq. */
export const META_PIXEL_ID = "1174743868590278";
export const MARKETING_KEY = "vempramagna:marketing-v1";
export type MarketingConsent = "accepted" | "declined";
type MetaEvent = "StartQuote" | "QuoteCompleted" | "Lead" | "WhatsAppClick";
type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: Fbq;
  loaded?: boolean;
  version?: string;
};
type MetaWindow = Window & { fbq?: Fbq; _fbq?: Fbq };

let consent: MarketingConsent | null = null;
let initialized = false;
let lastPath = "";
let quoteStarted = false;
let quoteCompleted = false;
let leadRegistered = false;

export function getMarketingConsent(): MarketingConsent | null {
  if (typeof window === "undefined") return null;
  if (consent) return consent;
  try {
    const value = window.localStorage.getItem(MARKETING_KEY);
    return value === "accepted" || value === "declined" ? value : null;
  } catch { return null; }
}

/** Remove arbitrary parameters before loading any analytics. Preserve only the
 * manual mode and a validated ad click identifier. Legacy plate URLs are consumed
 * by Wizard before this function is allowed to start the pixel. */
export function safeMetaUrl(): URL | null {
  const url = new URL(window.location.href);
  const pathname = url.pathname.replace(/\/+$/, "") || "/";
  if (!["/", "/cotacao"].includes(pathname)) return null;
  if (pathname === "/cotacao" && url.searchParams.has("placa")) return null;
  const clean = new URL(url.origin + pathname);
  if (pathname === "/cotacao" && url.searchParams.get("modo") === "manual") {
    clean.searchParams.set("modo", "manual");
  }
  const categoria = url.searchParams.get("veiculo") || (pathname === "/" ? url.searchParams.get("tipo") : null);
  if (categoria === "moto" || categoria === "carro") clean.searchParams.set("veiculo", categoria);
  const clickId = url.searchParams.get("fbclid");
  if (clickId && /^[A-Za-z0-9_-]{8,500}$/.test(clickId)) clean.searchParams.set("fbclid", clickId);
  if (["#como-funciona", "#duvidas", "#planos", "#simular", "#magna", "#vistoria"].includes(url.hash)) clean.hash = url.hash;
  if (clean.href !== url.href) window.history.replaceState(window.history.state, "", clean.href);
  return clean;
}

function ensurePixel(): Fbq {
  const w = window as MetaWindow;
  if (!initialized) {
    if (!w.fbq) {
      const fbq: Fbq = (...args: unknown[]) => {
        if (fbq.callMethod) fbq.callMethod(...args);
        else fbq.queue?.push(args);
      };
      fbq.queue = [];
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = "2.0";
      w.fbq = w._fbq = fbq;
      const script = document.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
    }
    w.fbq("set", "autoConfig", false, META_PIXEL_ID);
    w.fbq("consent", "grant");
    w.fbq("init", META_PIXEL_ID);
    initialized = true;
  }
  return w.fbq!;
}

function resetQuoteEvents() {
  quoteStarted = false;
  quoteCompleted = false;
  leadRegistered = false;
}

function startQuote(fbq: Fbq) {
  if (quoteStarted) return;
  fbq("trackCustom", "StartQuote");
  quoteStarted = true;
}

function syncPage() {
  if (typeof window === "undefined" || getMarketingConsent() !== "accepted") return;
  const url = safeMetaUrl();
  if (!url) return;
  const fbq = ensurePixel();
  if (lastPath !== url.pathname) {
    if (url.pathname === "/") resetQuoteEvents();
    fbq("track", "PageView");
    lastPath = url.pathname;
  }
  if (url.pathname === "/cotacao") startQuote(fbq);
}

function sendEvent(event: MetaEvent) {
  if (typeof window === "undefined" || getMarketingConsent() !== "accepted" || !safeMetaUrl()) return;
  syncMetaPage();
  const fbq = (window as MetaWindow).fbq;
  if (!fbq) return;
  switch (event) {
    case "StartQuote":
      startQuote(fbq);
      break;
    case "QuoteCompleted":
      if (quoteCompleted) return;
      fbq("trackCustom", event);
      quoteCompleted = true;
      break;
    case "Lead":
      if (leadRegistered) return;
      fbq("track", "Lead");
      leadRegistered = true;
      break;
    case "WhatsAppClick":
      fbq("trackCustom", event);
      break;
  }
}

export function setMarketingConsent(value: MarketingConsent) {
  consent = value;
  try { window.localStorage.setItem(MARKETING_KEY, value); } catch { /* optional storage */ }
  if (value === "declined") {
    (window as MetaWindow).fbq?.("consent", "revoke");
    lastPath = "";
    resetQuoteEvents();
    for (const name of ["_fbp", "_fbc"]) {
      document.cookie = name + "=; Max-Age=0; path=/; SameSite=Lax";
      document.cookie = name + "=; Max-Age=0; path=/; domain=" + window.location.hostname + "; SameSite=Lax";
    }
  } else {
    if (initialized) (window as MetaWindow).fbq?.("consent", "grant");
    syncMetaPage();
  }
}

// A blocked script or unavailable storage must never interfere with cotação.
export function syncMetaPage() {
  try { syncPage(); } catch { /* analytics are optional */ }
}
export function trackMetaEvent(event: MetaEvent) {
  try { sendEvent(event); } catch { /* analytics are optional */ }
}

/** Explicitly restart after the visitor requests another quote in the wizard. */
export function restartMetaQuote() {
  resetQuoteEvents();
  trackMetaEvent("StartQuote");
}
