import type { Band } from "@/config/scoring";

/** Server-rendered SVG ring gauge. */
export function ScoreGauge({ score, band }: { score: number; band: Band }) {
  const r = 84;
  const c = 2 * Math.PI * r;
  const filled = (Math.min(100, Math.max(0, score)) / 100) * c;
  return (
    <div
      className="relative mx-auto h-52 w-52"
      role="img"
      aria-label={`Money Health Score ${score} out of 100, ${band.label}`}
    >
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="100" cy="100" r={r} fill="none" stroke="#333333" strokeWidth="14" />
        <circle
          cx="100"
          cy="100"
          r={r}
          fill="none"
          stroke={band.color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${c}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-6xl font-bold tabular-nums">{score}</span>
        <span className="text-sm text-text-muted">out of 100</span>
      </div>
    </div>
  );
}
