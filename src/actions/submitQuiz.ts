"use server";

import { redirect } from "next/navigation";
import { customAlphabet } from "nanoid";
import { getDb } from "@/lib/db/client";
import { quizResults } from "@/lib/db/schema";
import { recordEvent } from "@/lib/eventsServer";
import { rateLimit } from "@/lib/rateLimit";
import { scoreAnswers } from "@/lib/scoring/scoreAnswers";
import { SubmitQuizSchema } from "@/lib/validation";

const newId = customAlphabet("abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789", 10);

export type SubmitQuizResult = { error: string };

/**
 * Validates answers, recomputes the score on the server (client scores are never
 * trusted), stores a result and redirects to it. Only returns on failure.
 */
export async function submitQuiz(
  answers: unknown,
  source?: string,
  sessionId?: string,
): Promise<SubmitQuizResult> {
  const parsed = SubmitQuizSchema.safeParse({ answers, source, sessionId });
  if (!parsed.success) return { error: "Some answers look invalid. Please restart the quiz." };

  if (!(await rateLimit("quiz", 10, 600))) {
    return { error: "Too many attempts. Please wait a few minutes and try again." };
  }

  const a = parsed.data.answers;
  const result = scoreAnswers(a);
  const id = newId();

  try {
    await getDb()
      .insert(quizResults)
      .values({
        id,
        answers: a,
        total: result.total,
        safety: result.pillars.safety,
        stability: result.pillars.stability,
        freedom: result.pillars.freedom,
        band: result.band,
        actionIds: result.actionIds,
        age: a.age ?? "",
        lifeStage: a.lifeStage ?? "",
        work: a.work ?? "",
        income: a.income ?? "",
        source: parsed.data.source ?? null,
        sessionId: parsed.data.sessionId ?? null,
      });
    await recordEvent({
      name: "quiz_complete",
      sessionId: parsed.data.sessionId,
      source: parsed.data.source,
      props: { band: result.band, total: result.total },
    });
  } catch (err) {
    console.error("submitQuiz failed", err);
    return { error: "We couldn't save your result. Please try again." };
  }

  redirect(`/result/${id}`);
}
