/**
 * Client-side first-party analytics helpers. No third-party trackers.
 * Safe to import from client components only.
 */
const SID_KEY = "mhs_sid";
const SRC_KEY = "mhs_src";

type Props = Record<string, string | number | boolean | null>;

function randomId(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("");
}

export function getSessionId(): string | undefined {
  try {
    let id = sessionStorage.getItem(SID_KEY);
    if (!id) {
      id = randomId();
      sessionStorage.setItem(SID_KEY, id);
    }
    return id;
  } catch {
    return undefined; // storage blocked (private mode etc.)
  }
}

const clean = (v: string | null) => (v && /^[A-Za-z0-9_.-]{1,40}$/.test(v) ? v : undefined);

/** Reads ?src= or utm_source on first sight and keeps it for the session. */
export function captureSource(): string | undefined {
  try {
    const q = new URLSearchParams(window.location.search);
    const fresh = clean(q.get("src")) ?? clean(q.get("utm_source"));
    if (fresh) sessionStorage.setItem(SRC_KEY, fresh);
    return fresh ?? sessionStorage.getItem(SRC_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

export function getSource(): string | undefined {
  try {
    return sessionStorage.getItem(SRC_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

export function track(name: string, props?: Props): void {
  try {
    const body = JSON.stringify({ name, sessionId: getSessionId(), source: getSource(), props });
    const blob = new Blob([body], { type: "application/json" });
    if (!navigator.sendBeacon?.("/api/events", blob)) {
      void fetch("/api/events", { method: "POST", body, keepalive: true }).catch(() => {});
    }
  } catch {
    // analytics must never break the page
  }
}
