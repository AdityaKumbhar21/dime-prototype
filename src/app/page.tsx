import Link from "next/link";
import { StickyCta } from "@/components/landing/StickyCta";
import { TrackView } from "@/components/TrackView";
import { copy } from "@/config/copy";
import type { Pillar } from "@/config/questions";
import { PILLAR_MAX } from "@/config/scoring";

function Cta({ id }: { id: string }) {
  return (
    <Link
      id={id}
      href="/quiz"
      className="inline-flex min-h-14 w-full items-center justify-between gap-4 rounded-xl bg-lime px-5 text-lg whitespace-nowrap font-semibold text-on-lime transition-colors hover:bg-lime-soft sm:w-auto"
    >
      {copy.landing.cta}
      <span aria-hidden="true">→</span>
    </Link>
  );
}

/** Small section label + rule, like a printed report. */
function Kicker({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="mb-6 flex items-center gap-3 border-t border-olive/40 pt-3 text-sm text-text-muted">
      <span className="tabular-nums text-olive">{n}</span>
      {children}
    </p>
  );
}

export default function Home() {
  const l = copy.landing;
  return (
    <>
      <TrackView event="landing_view" />

      <div className="mx-auto w-full max-w-5xl px-5">
        <p className="pt-5 text-sm font-semibold tracking-tight">Money Health Score</p>

        {/* ---------- Hero ---------- */}
        <header className="pt-10 pb-16 md:pt-16 md:pb-28">
          <div className="flex max-w-4xl flex-col gap-6">
            <p className="text-sm text-lime-soft">{l.eyebrow}</p>
            <h1 className="text-[2.75rem] leading-[1.02] font-bold tracking-[-0.03em] md:text-7xl">
              {l.headline}
              <br />
              <span className="text-lime">{l.headlineAccent}</span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-text-muted md:text-xl">{l.sub}</p>
            <div className="flex flex-col gap-3 sm:items-start">
              <Cta id="hero-cta" />
              <p className="text-sm text-text-muted">{l.ctaNote.join("  ·  ")}</p>
            </div>
          </div>
        </header>
      </div>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-20 px-5 pb-20 md:gap-28">
        {/* ---------- Hook questions ---------- */}
        <section aria-labelledby="hooks-h">
          <Kicker n="01">Before you start</Kicker>
          <h2 id="hooks-h" className="max-w-2xl text-3xl leading-tight font-bold tracking-tight md:text-5xl">
            {l.hooks.title}
          </h2>
          <ol className="mt-8 max-w-3xl">
            {l.hooks.items.map((q) => (
              <li key={q} className="border-b border-surface-2 py-5 text-xl leading-snug md:text-2xl">
                {q}
              </li>
            ))}
          </ol>
          <p className="mt-6 max-w-xl text-text-muted">{l.hooks.outro}</p>
        </section>

        {/* ---------- Pillars ---------- */}
        <section aria-labelledby="pillars-h">
          <Kicker n="02">What we measure</Kicker>
          <h2 id="pillars-h" className="text-3xl leading-tight font-bold tracking-tight md:text-5xl">
            {l.pillars.title}
          </h2>
          <p className="mt-3 max-w-xl text-text-muted">{l.pillars.sub}</p>

          {/* The 100 points, split by pillar weight. */}
          <div className="mt-10 flex gap-1" aria-hidden="true">
            {l.pillars.items.map((p, i) => (
              <div
                key={p.id}
                className={`h-3 rounded-sm ${i === 0 ? "bg-lime" : "bg-lime-soft"}`}
                style={{ flexGrow: PILLAR_MAX[p.id as Pillar] }}
              />
            ))}
          </div>
          <ol className="mt-1 flex gap-1">
            {l.pillars.items.map((p, i) => (
              <li
                key={p.id}
                className="flex min-w-0 flex-col gap-2 pt-3 pr-2"
                style={{ flexGrow: PILLAR_MAX[p.id as Pillar], flexBasis: 0 }}
              >
                <p className="text-sm text-text-muted tabular-nums">
                  {i + 1}. {p.name} · {PILLAR_MAX[p.id as Pillar]}
                </p>
                <h3 className="hidden text-2xl leading-tight font-semibold md:block">{p.question}</h3>
                <p className="hidden text-text-muted md:block">{p.body}</p>
              </li>
            ))}
          </ol>
          {/* On small screens the descriptions stack below, so the columns stay readable. */}
          <dl className="mt-6 flex flex-col md:hidden">
            {l.pillars.items.map((p) => (
              <div key={p.id} className="border-t border-surface-2 py-4">
                <dt className="text-xl font-semibold">{p.question}</dt>
                <dd className="mt-1 text-text-muted">{p.body}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ---------- How it works ---------- */}
        <section aria-labelledby="steps-h">
          <Kicker n="03">{l.steps.title}</Kicker>
          <h2 id="steps-h" className="sr-only">
            {l.steps.title}
          </h2>
          <ol className="flex flex-col">
            {l.steps.items.map((s, i) => (
              <li
                key={s.title}
                className="flex flex-col gap-1 border-b border-surface-2 py-5 md:flex-row md:items-baseline md:gap-10"
              >
                <h3 className="text-2xl font-semibold md:w-1/2 md:text-3xl">
                  <span className="mr-3 text-olive tabular-nums">{i + 1}</span>
                  {s.title}
                </h3>
                <p className="text-text-muted md:w-1/2">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- Straight talk ---------- */}
        <section aria-labelledby="talk-h">
          <Kicker n="04">{l.straightTalk.title}</Kicker>
          <h2 id="talk-h" className="sr-only">
            {l.straightTalk.title}
          </h2>
          <div className="flex flex-col gap-10 md:flex-row md:gap-16">
            <div className="md:w-1/2">
              <h3 className="text-2xl font-semibold">{l.straightTalk.isTitle}</h3>
              <ul className="mt-4 flex flex-col">
                {l.straightTalk.is.map((t) => (
                  <li key={t} className="border-t border-surface-2 py-3 text-lg">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:w-1/2">
              <h3 className="text-2xl font-semibold">{l.straightTalk.isntTitle}</h3>
              <ul className="mt-4 flex flex-col">
                {l.straightTalk.isnt.map((t) => (
                  <li key={t} className="border-t border-surface-2 py-3 text-lg text-text-muted">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section aria-labelledby="faq-h">
          <Kicker n="05">{l.faq.title}</Kicker>
          <h2 id="faq-h" className="sr-only">
            {l.faq.title}
          </h2>
          <div className="flex flex-col border-b border-surface-2">
            {l.faq.items.map((f) => (
              <details key={f.q} className="group border-t border-surface-2">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden="true" className="text-2xl leading-none text-olive group-open:hidden">
                    +
                  </span>
                  <span aria-hidden="true" className="hidden text-2xl leading-none text-olive group-open:inline">
                    −
                  </span>
                </summary>
                <p className="max-w-2xl pb-5 text-text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ---------- Final CTA ---------- */}
        <section aria-labelledby="final-h" className="rounded-2xl bg-surface px-5 py-10 md:px-12 md:py-14">
          <h2 id="final-h" className="max-w-2xl text-3xl leading-tight font-bold tracking-tight md:text-5xl">
            {l.final.title}
          </h2>
          <p className="mt-3 text-text-muted">{l.final.sub}</p>
          <div className="mt-8">
            <Cta id="final-cta" />
          </div>
        </section>
      </main>

      <StickyCta label={l.sticky} watchIds={["hero-cta", "final-cta"]} />
    </>
  );
}
