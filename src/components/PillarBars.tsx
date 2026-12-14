import { PILLAR_MAX } from "@/config/scoring";
import type { Pillar } from "@/config/questions";

const LABELS: Record<Pillar, string> = {
  safety: "Safety",
  stability: "Stability",
  freedom: "Freedom",
};

export function PillarBars({ scores }: { scores: Record<Pillar, number> }) {
  return (
    <ul className="flex flex-col gap-4">
      {(Object.keys(LABELS) as Pillar[]).map((p) => {
        const max = PILLAR_MAX[p];
        const pct = Math.round((scores[p] / max) * 100);
        return (
          <li key={p}>
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="font-medium">{LABELS[p]}</span>
              <span className="tabular-nums text-text-muted">
                {scores[p]} / {max}
              </span>
            </div>
            <div
              role="meter"
              aria-label={`${LABELS[p]} score`}
              aria-valuemin={0}
              aria-valuemax={max}
              aria-valuenow={scores[p]}
              className="h-3 overflow-hidden rounded-full bg-surface-2"
            >
              <div className="h-full rounded-full bg-lime-soft" style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
