"use client";

import { CTAS, type Interest } from "@/config/ctas";
import { copy } from "@/config/copy";
import { track } from "@/lib/events";
import { primaryButton, secondaryButton } from "./ui";

export function CtaButtons({ highlight }: { highlight?: Interest }) {
  const ordered = [...CTAS].sort((a, b) => Number(b.id === highlight) - Number(a.id === highlight));
  return (
    <section className="rounded-2xl bg-surface p-4" aria-labelledby="thanks-h">
      <h2 id="thanks-h" className="text-xl font-semibold">
        {copy.result.thanksHeading}
      </h2>
      <p className="mt-1 text-sm text-text-muted">{copy.result.thanksBody}</p>
      <div className="mt-4 grid gap-3">
        {ordered.map((c, i) => (
          <a
            key={c.id}
            href={c.href}
            target={c.href === "#" ? undefined : "_blank"}
            rel="noopener noreferrer"
            onClick={() => track("cta_click", { cta: c.id })}
            className={i === 0 ? primaryButton : secondaryButton}
          >
            {c.label}
          </a>
        ))}
      </div>
    </section>
  );
}
