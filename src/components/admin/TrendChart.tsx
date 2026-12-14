"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
  type TooltipValueType,
} from "recharts";
import type { DayPoint } from "@/lib/admin/queries";

const LINE = "#D4E676";
const GRID = "#333333";
const MUTED = "#A3A3A3";

const dayLabel = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

function Tip({ active, payload }: TooltipContentProps<TooltipValueType, string | number>) {
  const p = payload?.[0]?.payload as DayPoint | undefined;
  if (!active || !p) return null;
  return (
    <div className="rounded-lg border border-surface-2 bg-bg px-3 py-2 text-sm">
      <p className="text-text-muted">{dayLabel(p.day)}</p>
      <p className="font-medium tabular-nums">{p.leads} leads</p>
    </div>
  );
}

/** Single series: 2px line, hairline grid, crosshair + tooltip on hover. */
export function TrendChart({ data }: { data: DayPoint[] }) {
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 192 }}>
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid stroke={GRID} strokeWidth={1} vertical={false} />
          <XAxis
            dataKey="day"
            tickFormatter={dayLabel}
            tick={{ fill: MUTED, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            minTickGap={40}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: MUTED, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={44}
          />
          <Tooltip content={Tip} cursor={{ stroke: MUTED, strokeWidth: 1 }} />
          <Line
            type="linear"
            dataKey="leads"
            stroke={LINE}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 5, fill: LINE, stroke: "#151515", strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
