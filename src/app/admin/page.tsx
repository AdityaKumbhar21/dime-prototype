import type { Metadata } from "next";
import Link from "next/link";
import { adminLogout } from "@/actions/adminAuth";
import { ExportCsvButton } from "@/components/admin/ExportCsvButton";
import { FunnelCard } from "@/components/admin/FunnelCard";
import { KpiTile } from "@/components/admin/KpiTile";
import { MeterList } from "@/components/admin/MeterList";
import { TrendChart } from "@/components/admin/TrendChart";
import { CTAS } from "@/config/ctas";
import { QUESTIONS } from "@/config/questions";
import { BANDS } from "@/config/scoring";
import {
  biggestLeak,
  fmtInt,
  fmtPct,
  maskContact,
  parseRange,
  previousWindow,
  rangeStart,
  rate,
  relChange,
  type Range,
} from "@/lib/admin/format";
import {
  getBandCounts,
  getByIncome,
  getDailyLeads,
  getFunnel,
  getLatestLeads,
  getLeadsByInterest,
  getStopPoints,
  getTopSources,
  type FunnelStep,
} from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const RANGES: { id: Range; label: string; prevLabel: string }[] = [
  { id: "7", label: "7 days", prevLabel: "previous 7 days" },
  { id: "30", label: "30 days", prevLabel: "previous 30 days" },
  { id: "all", label: "All time", prevLabel: "" },
];

const SHORT: Record<string, string> = {
  age: "Age group",
  lifeStage: "Life stage",
  dependents: "Dependents",
  work: "Work",
  income: "Income",
  efMonths: "Emergency fund",
  health: "Health cover",
  term: "Term cover",
  emiShare: "EMI share",
  card: "Credit card",
  costlyDebt: "Costly debt",
  saveRate: "Savings rate",
  invest: "Investing",
  goal: "Money goal",
};

const count = (steps: FunnelStep[], key: FunnelStep["key"]) => steps.find((s) => s.key === key)?.count ?? 0;

function metrics(f: FunnelStep[]) {
  const visitors = count(f, "landing_view");
  const starts = count(f, "quiz_start");
  const completes = count(f, "quiz_complete");
  const leads = count(f, "lead");
  return {
    visitors,
    leads,
    completion: rate(completes, starts),
    leadRate: rate(leads, completes),
    overall: rate(leads, visitors),
  };
}

const diff = (a: number | null, b: number | null) => (a === null || b === null ? null : a - b);

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const range = parseRange((await searchParams).range);
  const from = rangeStart(range);
  const prevWin = previousWindow(range);

  const [funnel, prevFunnel, daily, stops, sources, bands, income, interests, leads] = await Promise.all([
    getFunnel(from),
    prevWin ? getFunnel(prevWin.from, prevWin.to) : Promise.resolve(null),
    getDailyLeads(from),
    getStopPoints(from),
    getTopSources(from),
    getBandCounts(from),
    getByIncome(from),
    getLeadsByInterest(from),
    getLatestLeads(from, 50),
  ]);

  const m = metrics(funnel);
  const p = prevFunnel ? metrics(prevFunnel) : null;
  const leakIdx = biggestLeak(funnel.map((s) => s.count));
  const leakFrom = leakIdx !== null ? funnel[leakIdx - 1] : undefined;
  const leakTo = leakIdx !== null ? funnel[leakIdx] : undefined;

  const stopRows = stops
    .map((s) => ({ label: s.key === "" ? "Before question 1" : `After “${SHORT[s.key] ?? s.key}”`, value: s.count }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
  const quitters = stops.reduce((s, r) => s + r.count, 0);

  const incomeOpts = QUESTIONS.find((q) => q.id === "income")?.options ?? [];
  const prevLabel = RANGES.find((r) => r.id === range)?.prevLabel;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 py-6">
      {env.showSampleBanner() && (
        <p role="status" className="mb-5 border-l-2 border-band-stabilising pl-3 text-sm">
          <strong className="text-band-stabilising">Sample data.</strong>{" "}
          <span className="text-text-muted">Generated for the demo. These are not real people.</span>
        </p>
      )}

      {/* Filters live in one row, top right, and apply to everything below. */}
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Funnel</h1>
        <nav aria-label="Date range" className="ml-auto flex gap-1">
          {RANGES.map((r) => (
            <Link
              key={r.id}
              href={`/admin?range=${r.id}`}
              aria-current={r.id === range ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-lg px-3 text-sm ${
                r.id === range ? "bg-lime font-medium text-on-lime" : "text-text-muted hover:bg-surface"
              }`}
            >
              {r.label}
            </Link>
          ))}
        </nav>
        <form action={adminLogout}>
          <button type="submit" className="min-h-11 px-2 text-sm text-text-muted underline underline-offset-2">
            Sign out
          </button>
        </form>
      </header>

      {/* ---------- 1. The answer, in words ---------- */}
      <p className="mt-6 max-w-3xl text-xl leading-snug md:text-2xl">
        {fmtInt(m.visitors)} visitors became <strong className="font-semibold">{fmtInt(m.leads)} leads</strong>{" "}
        <span className="text-text-muted">({fmtPct(m.overall, 1)} overall)</span>.
        {leakFrom && leakTo && (
          <>
            {" "}
            The biggest drop is <strong className="font-semibold">{leakFrom.label.toLowerCase()} → {leakTo.label.toLowerCase()}</strong>, where only{" "}
            {fmtPct(rate(leakTo.count, leakFrom.count))} continue.
          </>
        )}
      </p>

      {/* ---------- 2. Four numbers that say "are we doing well?" ---------- */}
      <section aria-label="Key numbers" className="mt-6 grid grid-cols-2 border-y border-surface-2 md:grid-cols-4">
        <KpiTile label="Visitors" value={fmtInt(m.visitors)} change={p ? relChange(m.visitors, p.visitors) : undefined} hint="All time" />
        <KpiTile
          label="Quiz completion"
          value={fmtPct(m.completion)}
          change={p ? diff(m.completion, p.completion) : undefined}
          changeUnit="pts"
          hint="Completes ÷ starts"
        />
        <KpiTile
          label="Lead rate"
          value={fmtPct(m.leadRate)}
          change={p ? diff(m.leadRate, p.leadRate) : undefined}
          changeUnit="pts"
          hint="Leads ÷ completes"
        />
        <KpiTile label="Leads" value={fmtInt(m.leads)} change={p ? relChange(m.leads, p.leads) : undefined} hint="All time" />
      </section>
      {prevLabel && <p className="mt-2 text-xs text-text-muted">Changes compare with the {prevLabel}.</p>}

      {/* ---------- 3. Where people go, and where they leak ---------- */}
      <div className="mt-10 grid gap-10 md:grid-cols-[1.4fr_1fr]">
        <FunnelCard steps={funnel} />
        <MeterList
          title="Where quiz quitters stop"
          caption={`${fmtInt(quitters)} people started but didn't finish. Last question they answered:`}
          rows={stopRows}
          highlight={0}
        />
      </div>

      {/* ---------- 4. Trend ---------- */}
      <section aria-labelledby="trend-h" className="mt-10 border-t border-surface-2 pt-6">
        <h2 id="trend-h" className="text-lg font-semibold">
          Leads per day
        </h2>
        <p className="text-sm text-text-muted">Complete days only. Today is left out until it ends.</p>
        <TrendChart data={daily} />
      </section>

      {/* ---------- 5. Sources: several measures per row, so a table ---------- */}
      <section aria-labelledby="src-h" className="mt-10 border-t border-surface-2 pt-6">
        <h2 id="src-h" className="text-lg font-semibold">
          Sources
        </h2>
        <p className="text-sm text-text-muted">From ?src= or utm_source. Sorted by visitors.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-text-muted">
              <tr className="border-b border-surface-2">
                <th className="py-2 text-left font-normal">Source</th>
                <th className="py-2 text-right font-normal">Visitors</th>
                <th className="hidden py-2 text-right font-normal sm:table-cell">Completes</th>
                <th className="py-2 text-right font-normal">Leads</th>
                <th className="py-2 text-right font-normal">→ Lead</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((s) => (
                <tr key={s.source} className="border-b border-surface-2">
                  <td className="py-2">{s.source}</td>
                  <td className="py-2 text-right tabular-nums">{fmtInt(s.views)}</td>
                  <td className="hidden py-2 text-right tabular-nums sm:table-cell">{fmtInt(s.completes)}</td>
                  <td className="py-2 text-right tabular-nums">{fmtInt(s.leads)}</td>
                  <td className="py-2 text-right font-medium tabular-nums">{fmtPct(rate(s.leads, s.views), 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- 6. Details on demand ---------- */}
      <details className="group mt-10 border-t border-surface-2 pt-4">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-lg font-semibold [&::-webkit-details-marker]:hidden">
          Who is taking the quiz
          <span aria-hidden="true" className="text-sm font-normal text-text-muted group-open:hidden">
            Show
          </span>
          <span aria-hidden="true" className="hidden text-sm font-normal text-text-muted group-open:inline">
            Hide
          </span>
        </summary>
        <div className="mt-4 grid gap-10 md:grid-cols-3">
          <MeterList
            title="Score band"
            rows={BANDS.map((b) => ({ label: b.label, value: bands.find((x) => x.key === b.id)?.count ?? 0 }))}
          />
          <MeterList
            title="Income bracket"
            caption="Completed quizzes"
            rows={incomeOpts.map((o) => ({ label: o.label, value: income.find((x) => x.income === o.id)?.completes ?? 0 }))}
          />
          <MeterList
            title="Lead interest"
            rows={CTAS.map((c) => ({ label: c.label, value: interests.find((x) => x.key === c.id)?.count ?? 0 }))}
          />
        </div>
      </details>

      {/* ---------- 7. The people ---------- */}
      <section aria-labelledby="leads-h" className="mt-10 border-t border-surface-2 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="leads-h" className="text-lg font-semibold">
              Latest leads
            </h2>
            <p className="text-sm text-text-muted">Contacts masked. The CSV has full details.</p>
          </div>
          <ExportCsvButton range={range} />
        </div>
        <div className="mt-3 max-h-[26rem] overflow-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="sticky top-0 bg-bg text-text-muted">
              <tr className="border-b border-surface-2">
                {["When", "Name", "Contact", "Interest", "Band", "Score"].map((h) => (
                  <th key={h} className={`py-2 pr-3 font-normal ${h === "Score" ? "text-right" : ""}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-text-muted">
                    No leads in this range yet.
                  </td>
                </tr>
              )}
              {leads.map((l) => (
                <tr key={l.id} className="border-b border-surface-2">
                  <td className="py-2 pr-3 whitespace-nowrap text-text-muted">
                    {new Date(l.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </td>
                  <td className="py-2 pr-3">{l.name}</td>
                  <td className="py-2 pr-3 whitespace-nowrap tabular-nums">{maskContact(l.contact, l.contactType)}</td>
                  <td className="py-2 pr-3">{CTAS.find((c) => c.id === l.interest)?.label ?? l.interest}</td>
                  <td className="py-2 pr-3">{BANDS.find((b) => b.id === l.band)?.label ?? l.band}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{l.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
