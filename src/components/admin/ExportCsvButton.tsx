"use client";

import { useState, useTransition } from "react";
import { exportLeadsCsv } from "@/actions/exportLeads";
import { secondaryButton } from "@/components/ui";

export function ExportCsvButton({ range }: { range: string }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        disabled={pending}
        className={`${secondaryButton} sm:min-h-10 sm:text-sm`}
        onClick={() =>
          start(async () => {
            setErr("");
            try {
              const csv = await exportLeadsCsv(range);
              const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
              const a = document.createElement("a");
              a.href = url;
              a.download = `leads-${range}.csv`;
              a.click();
              URL.revokeObjectURL(url);
            } catch {
              setErr("Export failed. Please sign in again.");
            }
          })
        }
      >
        {pending ? "Preparing…" : "Export CSV"}
      </button>
      {err && <span className="text-sm text-band-survival">{err}</span>}
    </div>
  );
}
