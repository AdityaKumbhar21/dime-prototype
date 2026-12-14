import { fmtPct } from "@/lib/admin/format";

/**
 * Big number + change vs the previous period. Direction is shown with an arrow and words,
 * never colour alone.
 */
export function KpiTile({
  label,
  value,
  change,
  changeUnit = "rel",
  hint,
}: {
  label: string;
  value: string;
  /** Relative change (0.12 = +12%) or, for rates, the difference in points (0.03 = +3 pts). */
  change?: number | null;
  changeUnit?: "rel" | "pts";
  hint?: string;
}) {
  let delta: React.ReactNode = <span className="text-text-muted">{hint ?? " "}</span>;
  if (change !== undefined && change !== null) {
    const up = change > 0.0005;
    const down = change < -0.0005;
    const amount =
      changeUnit === "pts" ? `${Math.abs(change * 100).toFixed(1)} pts` : fmtPct(Math.abs(change));
    delta = (
      <span className={up ? "text-band-freedom" : down ? "text-band-survival" : "text-text-muted"}>
        <span aria-hidden="true">{up ? "▲" : down ? "▼" : "■"}</span>{" "}
        <span className="sr-only">{up ? "Up" : down ? "Down" : "No change"} </span>
        {amount}
        <span className="text-text-muted"> vs previous</span>
      </span>
    );
  }
  return (
    <div className="flex flex-col gap-1 py-4 pr-4">
      <p className="text-sm text-text-muted">{label}</p>
      <p className="text-4xl font-bold tracking-tight tabular-nums">{value}</p>
      <p className="text-xs tabular-nums">{delta}</p>
    </div>
  );
}
