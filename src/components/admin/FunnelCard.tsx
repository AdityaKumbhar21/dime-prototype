import { biggestLeak, fmtInt, fmtPct, rate } from "@/lib/admin/format";
import type { FunnelStep } from "@/lib/admin/queries";

/**
 * Funnel as aligned bars (length encodes quantity). Emphasis form: every step is neutral
 * grey except the one with the lowest step conversion, which is the leak to fix first.
 */
export function FunnelCard({ steps }: { steps: FunnelStep[] }) {
  const top = Math.max(1, ...steps.map((s) => s.count));
  const leak = biggestLeak(steps.map((s) => s.count));
  return (
    <section aria-labelledby="funnel-h">
      <h2 id="funnel-h" className="text-lg font-semibold">
        Funnel
      </h2>
      <p className="text-sm text-text-muted">Unique visitors at each step. Percent = kept from the step above.</p>
      <ol className="mt-5 flex flex-col">
        {steps.map((s, i) => {
          const prev = steps[i - 1];
          const kept = prev ? rate(s.count, prev.count) : null;
          const isLeak = i === leak;
          return (
            <li key={s.key} className="grid grid-cols-[7.5rem_1fr_4.5rem] items-center gap-3 py-1.5 md:grid-cols-[8rem_1fr_4.5rem_10.5rem]">
              <span className="text-sm">{s.label}</span>
              <span className="h-6" aria-hidden="true">
                <span
                  className={`block h-full rounded-r-[4px] ${isLeak ? "bg-lime" : "bg-olive/70"}`}
                  style={{ width: `${Math.max(0.5, (s.count / top) * 100)}%` }}
                />
              </span>
              <span className="text-right text-sm font-medium tabular-nums">{fmtInt(s.count)}</span>
              <span className="col-span-3 -mt-1 pl-[8.25rem] text-xs text-text-muted tabular-nums md:col-span-1 md:mt-0 md:pl-0">
                {kept !== null && (
                  <>
                    {fmtPct(kept)} kept
                    {isLeak && <span className="ml-2 font-medium whitespace-nowrap text-text">← biggest drop</span>}
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
