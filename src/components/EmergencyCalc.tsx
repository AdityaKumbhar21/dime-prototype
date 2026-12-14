"use client";

import { useState } from "react";
import { copy } from "@/config/copy";
import { inputClass } from "./ui";

const toNum = (v: string) => {
  const n = Number(v.replace(/,/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : 0;
};
const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** Client-only. These numbers are never sent, stored or logged. */
export function EmergencyCalc() {
  const [expenses, setExpenses] = useState("");
  const [savings, setSavings] = useState("");
  const e = toNum(expenses);
  const s = toNum(savings);
  const target = 6 * e;
  const gap = Math.max(0, target - s);
  const months = e > 0 ? s / e : 0;
  const pct = Math.min(100, (months / 6) * 100);

  return (
    <section className="rounded-2xl bg-surface p-4" aria-labelledby="calc-h">
      <h2 id="calc-h" className="text-xl font-semibold">
        {copy.result.calcHeading}
      </h2>
      <p className="mt-1 text-sm text-text-muted">{copy.result.calcIntro}</p>
      <div className="mt-4 grid gap-3">
        <label className="grid gap-1.5 text-sm">
          Monthly expenses (₹)
          <input
            className={inputClass}
            inputMode="numeric"
            autoComplete="off"
            placeholder="e.g. 30000"
            value={expenses}
            onChange={(ev) => setExpenses(ev.target.value)}
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          Current savings (₹)
          <input
            className={inputClass}
            inputMode="numeric"
            autoComplete="off"
            placeholder="e.g. 90000"
            value={savings}
            onChange={(ev) => setSavings(ev.target.value)}
          />
        </label>
      </div>
      {e > 0 && (
        <div className="mt-4 grid gap-3" aria-live="polite">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-text-muted">6-month target</dt>
              <dd className="text-lg font-semibold tabular-nums">{rupees(target)}</dd>
            </div>
            <div>
              <dt className="text-text-muted">Still to build</dt>
              <dd className="text-lg font-semibold tabular-nums">{rupees(gap)}</dd>
            </div>
          </dl>
          <div>
            <div className="mb-1.5 flex justify-between text-sm">
              <span>Months covered</span>
              <span className="tabular-nums text-text-muted">{months.toFixed(1)} of 6</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-lime-soft" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
