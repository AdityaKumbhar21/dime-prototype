/** Pure helpers for the admin UI and CSV export. */

/** +919876543210 → "+91 98•••••10"; a@b.com → "a•••@b.com". */
export function maskContact(contact: string, type: string): string {
  if (type === "email") {
    const [user = "", domain = ""] = contact.split("@");
    return `${user.slice(0, 1)}•••@${domain}`;
  }
  const digits = contact.replace(/^\+91/, "");
  if (digits.length < 4) return "•••";
  return `+91 ${digits.slice(0, 2)}•••••${digits.slice(-2)}`;
}

/**
 * Quotes a CSV cell and neutralises spreadsheet formula injection: a cell starting with
 * = + - @ (or tab/CR) gets a leading apostrophe. Our own validated +91 phone numbers are exempt.
 */
export function csvCell(value: string | number | boolean | null | undefined): string {
  let s = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s) && !/^\+91\d{10}$/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function toCsv(header: string[], rows: (string | number | boolean | null | undefined)[][]): string {
  return [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
}

export type Range = "7" | "30" | "all";

export function parseRange(v: string | string[] | undefined): Range {
  const s = Array.isArray(v) ? v[0] : v;
  return s === "7" || s === "all" ? s : "30";
}

export function rangeStart(range: Range, now = Date.now()): Date | null {
  return range === "all" ? null : new Date(now - Number(range) * 86_400_000);
}

/** Step-to-step conversion %, or null when the previous step is 0. */
export function stepPct(prev: number, cur: number): number | null {
  return prev > 0 ? Math.round((cur / prev) * 100) : null;
}

/** Previous window of the same length, for "vs previous period" deltas. */
export function previousWindow(range: Range, now = Date.now()): { from: Date; to: Date } | null {
  if (range === "all") return null;
  const len = Number(range) * 86_400_000;
  return { from: new Date(now - 2 * len), to: new Date(now - len) };
}

export const rate = (num: number, den: number): number | null => (den > 0 ? num / den : null);

/** Relative change, e.g. 0.12 for +12%. Null when there is nothing to compare against. */
export function relChange(cur: number, prev: number): number | null {
  return prev > 0 ? (cur - prev) / prev : null;
}

export const fmtInt = (n: number) => n.toLocaleString("en-IN");
export const fmtPct = (r: number | null, digits = 0) =>
  r === null ? "–" : `${(r * 100).toFixed(digits)}%`;

/** The funnel step with the lowest step conversion: the leak to fix first. */
export function biggestLeak(counts: number[]): number | null {
  let worst: number | null = null;
  let worstRate = Infinity;
  for (let i = 1; i < counts.length; i++) {
    const r = rate(counts[i] ?? 0, counts[i - 1] ?? 0);
    if (r !== null && r < worstRate) {
      worstRate = r;
      worst = i;
    }
  }
  return worst;
}
