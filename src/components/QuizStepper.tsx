"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { submitQuiz } from "@/actions/submitQuiz";
import { copy } from "@/config/copy";
import type { QuizQuestion } from "@/config/questions";
import { captureSource, getSessionId, getSource, track } from "@/lib/events";
import { isSkipped } from "@/lib/scoring/scoreAnswers";
import { ProgressBar } from "./ProgressBar";

type Answers = Record<string, string>;

export function QuizStepper({ questions }: { questions: readonly QuizQuestion[] }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);

  // `term` disappears when dependents = no, so the visible list depends on answers.
  const visible = useMemo(() => questions.filter((q) => !isSkipped(q, answers)), [questions, answers]);
  const q = visible[step];

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    captureSource();
    track("quiz_start");
  }, []);

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  if (!q) return null;

  function choose(optionId: string) {
    if (!q || pending) return;
    const next: Answers = { ...answers, [q.id]: optionId };
    setAnswers(next);
    setError(null);
    track("question_answered", { q_id: q.id, index: step });

    const nextVisible = questions.filter((x) => !isSkipped(x, next));
    if (step >= nextVisible.length - 1) {
      // Send only answers to questions that were actually shown.
      const payload: Answers = {};
      for (const x of nextVisible) {
        const v = next[x.id];
        if (v !== undefined) payload[x.id] = v;
      }
      startTransition(async () => {
        const res = await submitQuiz(payload, getSource(), getSessionId());
        // On success the action redirects, so a return value always means failure.
        if (res) setError(res.error);
      });
    } else {
      setStep(step + 1);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-4 py-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setStep(Math.max(0, step - 1))}
          disabled={step === 0 || pending}
          className="min-h-11 min-w-11 rounded-lg px-3 text-sm text-text-muted hover:text-text disabled:invisible"
          aria-label={copy.quiz.back}
        >
          ← {copy.quiz.back}
        </button>
        <p className="ml-auto text-sm text-text-muted" aria-live="polite">
          {copy.quiz.stepOf(step + 1, visible.length)}
        </p>
      </div>

      <ProgressBar value={step + 1} max={visible.length} label="Quiz progress" />

      <fieldset className="flex flex-col gap-4" disabled={pending}>
        <legend className="sr-only">{q.text}</legend>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-semibold leading-snug outline-none"
        >
          {q.text}
        </h1>
        <div className="flex flex-col gap-2.5">
          {q.options.map((o) => {
            const selected = answers[q.id] === o.id;
            return (
              <button
                key={o.id}
                type="button"
                aria-pressed={selected}
                onClick={() => choose(o.id)}
                className={`min-h-12 w-full rounded-xl border px-4 py-3 text-left text-base transition ${
                  selected
                    ? "border-lime bg-surface-2"
                    : "border-transparent bg-surface hover:bg-surface-2"
                }`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div aria-live="polite" className="min-h-6 text-sm">
        {pending && <p className="text-text-muted">{copy.quiz.submitting}</p>}
        {error && <p className="text-band-survival">{error}</p>}
      </div>
    </div>
  );
}
