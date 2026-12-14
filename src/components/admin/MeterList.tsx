import { fmtInt, fmtPct } from "@/lib/admin/format";

export interface MeterRow {
  label: string;
  value: number;
}

/**
 * A name, a bar and a figure per row, bars aligned on one baseline (server-rendered,
 * no chart library). Optional `highlight` draws one row in the accent and the rest in grey.
 */
export function MeterList({
  title,
  caption,
  rows,
  highlight,
  showShare = true,
}: {
  title: string;
  caption?: string;
  rows: MeterRow[];
  highlight?: number;
  showShare?: boolean;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  const total = rows.reduce((s, r) => s + r.value, 0);
  return (
    <section aria-label={title}>
      <h3 className="font-semibold">{title}</h3>
      {caption && <p className="text-sm text-text-muted">{caption}</p>}
      {total === 0 ? (
        <p className="py-4 text-sm text-text-muted">No data in this range.</p>
      ) : (
        <table className="mt-3 w-full text-sm">
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.label}>
                <th scope="row" className="w-[38%] py-1.5 pr-3 text-left font-normal">
                  {r.label}
                </th>
                <td className="py-1.5" aria-hidden="true">
                  <span
                    className={`block h-4 rounded-r-[4px] ${
                      highlight === undefined ? "bg-lime-soft" : i === highlight ? "bg-lime" : "bg-olive/70"
                    }`}
                    style={{ width: `${Math.max(0.5, (r.value / max) * 100)}%` }}
                  />
                </td>
                <td className="w-16 py-1.5 pl-3 text-right tabular-nums">{fmtInt(r.value)}</td>
                {showShare && (
                  <td className="w-12 py-1.5 pl-2 text-right text-text-muted tabular-nums">
                    {fmtPct(r.value / total)}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
