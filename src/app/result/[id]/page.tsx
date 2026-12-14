import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { ActionCard } from "@/components/ActionCard";
import { CtaButtons } from "@/components/CtaButtons";
import { LeadForm } from "@/components/LeadForm";
import { ShareButton } from "@/components/ShareButton";
import { Disclaimer } from "@/components/Disclaimer";
import { EmergencyCalc } from "@/components/EmergencyCalc";
import { PillarBars } from "@/components/PillarBars";
import { ScoreGauge } from "@/components/ScoreGauge";
import { ACTION_BY_ID } from "@/config/actions";
import { copy } from "@/config/copy";
import { INTERESTS } from "@/config/ctas";
import { BANDS } from "@/config/scoring";
import { getDb } from "@/lib/db/client";
import { leads, quizResults } from "@/lib/db/schema";
import { IdSchema } from "@/lib/validation";

const loadResult = cache(async (id: string) => {
  if (!IdSchema.safeParse(id).success) return null;
  const [row] = await getDb().select().from(quizResults).where(eq(quizResults.id, id)).limit(1);
  return row ?? null;
});

/** Only the interest is read back, never name or contact. */
const loadLeadInterest = cache(async (id: string) => {
  const [row] = await getDb()
    .select({ interest: leads.interest })
    .from(leads)
    .where(eq(leads.resultId, id))
    .limit(1);
  return row?.interest ?? null;
});

export async function generateMetadata({ params }: PageProps<"/result/[id]">): Promise<Metadata> {
  const { id } = await params;
  const row = await loadResult(id);
  const title = row ? `I scored ${row.total}/100 on the Money Health Score` : "Your result";
  return {
    title: "Your result",
    robots: { index: false, follow: false },
    openGraph: { title, images: row ? [`/api/og/${id}?format=og`] : [] },
    twitter: { card: "summary_large_image", title },
  };
}

export default async function ResultPage({ params }: PageProps<"/result/[id]">) {
  const { id } = await params;
  const row = await loadResult(id);
  if (!row) notFound();

  const interest = await loadLeadInterest(id);
  const band = BANDS.find((b) => b.id === row.band) ?? BANDS[0]!;
  const actions = row.actionIds.flatMap((aid) => {
    const a = ACTION_BY_ID.get(aid);
    return a ? [a] : [];
  });

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-4 py-6">
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-sm font-medium uppercase tracking-wide text-text-muted">
          {copy.result.title}
        </h1>
        <ScoreGauge score={row.total} band={band} />
        <p className="text-2xl font-semibold" style={{ color: band.color }}>
          {band.label}
        </p>
        <ShareButton resultId={id} />
      </header>

      <section className="rounded-2xl bg-surface p-4" aria-labelledby="pillars-h">
        <h2 id="pillars-h" className="mb-4 text-lg font-semibold">
          {copy.result.pillarsHeading}
        </h2>
        <PillarBars scores={{ safety: row.safety, stability: row.stability, freedom: row.freedom }} />
      </section>

      <section aria-labelledby="actions-h" className="flex flex-col gap-3">
        <h2 id="actions-h" className="text-xl font-semibold">
          {copy.result.actionsHeading}
        </h2>
        <ol className="flex flex-col gap-3">
          {actions.map((a, i) => (
            <ActionCard key={a.id} action={a} index={i} />
          ))}
        </ol>
      </section>

      <EmergencyCalc />

      {interest ? (
        <CtaButtons highlight={INTERESTS.find((i) => i === interest)} />
      ) : (
        <LeadForm resultId={id} />
      )}

      <Disclaimer />
    </main>
  );
}
