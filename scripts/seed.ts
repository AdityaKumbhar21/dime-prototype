import { customAlphabet } from "nanoid";
import { eq } from "drizzle-orm";
import { copy } from "../src/config/copy";
import { QUESTIONS, type QuizQuestion } from "../src/config/questions";
import { isSkipped, scoreAnswers } from "../src/lib/scoring/scoreAnswers";
import { schema, scriptDb } from "./db";

/**
 * Generates labelled SAMPLE data (is_sample = true) so the admin dashboard has a realistic funnel.
 * Deterministic (seeded PRNG) and idempotent (clears previous sample rows first).
 * Answers are scored with the real scoreAnswers, so the data is consistent with the app.
 */
const SESSIONS = Number(process.env.SEED_SESSIONS ?? 5000);
const DAYS = 60;
const BATCH = 500;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20261214);
const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)]!;
function weighted<T>(items: readonly [T, number][]): T {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let r = rnd() * total;
  for (const [v, w] of items) if ((r -= w) <= 0) return v;
  return items[items.length - 1]![0];
}

const resultId = customAlphabet("abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789", 10);
const leadId = customAlphabet("abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789", 12);
const sessionId = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 18);

const SOURCES: [string | null, number][] = [
  ["ig_bio", 34],
  ["reel_101", 14],
  ["reel_102", 9],
  ["story", 12],
  ["newsletter", 9],
  [null, 22], // direct
];
const FIRST_NAMES = ["Aarav", "Diya", "Kabir", "Meera", "Rohan", "Isha", "Vikram", "Anaya", "Arjun", "Sana", "Neel", "Tara"];

function answerQuestion(q: QuizQuestion, skill: number): string {
  if (q.pillar === "profile") {
    if (q.id === "income") return weighted([["lt25k", 18], ["25_50k", 32], ["50k_1l", 28], ["1l_2l", 15], ["2lp", 7]]);
    if (q.id === "dependents") return weighted([["yes", 48], ["no", 52]]);
    return pick(q.options).id;
  }
  // Rank options worst → best by points, then choose near `skill` (0..1) with some noise.
  const ranked = [...q.options].sort((a, b) => a.points - b.points);
  const idx = Math.min(ranked.length - 1, Math.max(0, Math.round((skill * 0.65 + rnd() * 0.35) * (ranked.length - 1))));
  return ranked[idx]!.id;
}

function buildSession(i: number) {
  const created = Date.now() - Math.pow(rnd(), 1.3) * DAYS * 86_400_000;
  const source = weighted(SOURCES);
  const sid = sessionId();
  const t = (offsetSec: number) => new Date(created + offsetSec * 1000);
  const ev: (typeof schema.events.$inferInsert)[] = [];
  const base = { sessionId: sid, source, isSample: true };

  ev.push({ ...base, name: "landing_view", props: { source }, createdAt: t(0) });
  if (rnd() > 0.72) return { ev };
  ev.push({ ...base, name: "quiz_start", createdAt: t(4) });

  const skill = rnd();
  const answers: Record<string, string> = {};
  let sec = 6;
  let idx = 0;
  let finished = true;
  for (const q of QUESTIONS) {
    if (isSkipped(q, answers)) continue;
    // Drop-off: gentle per step, with a bump at the money-heavy questions.
    const bump = q.id === "income" || q.id === "efMonths" || q.id === "emiShare" ? 0.045 : 0;
    if (idx > 0 && rnd() < 0.015 + bump) {
      finished = false;
      break;
    }
    answers[q.id] = answerQuestion(q, skill);
    sec += 4 + Math.floor(rnd() * 6);
    ev.push({ ...base, name: "question_answered", props: { q_id: q.id, index: idx }, createdAt: t(sec) });
    idx++;
  }
  if (!finished) return { ev };

  const result = scoreAnswers(answers);
  const rid = resultId();
  const quiz: typeof schema.quizResults.$inferInsert = {
    id: rid,
    createdAt: t(sec + 1),
    answers,
    total: result.total,
    safety: result.pillars.safety,
    stability: result.pillars.stability,
    freedom: result.pillars.freedom,
    band: result.band,
    actionIds: result.actionIds,
    age: answers.age ?? "",
    lifeStage: answers.lifeStage ?? "",
    work: answers.work ?? "",
    income: answers.income ?? "",
    source,
    sessionId: sid,
    isSample: true,
  };
  ev.push({ ...base, name: "quiz_complete", props: { band: result.band, total: result.total }, createdAt: t(sec + 1) });

  let lead: typeof schema.leads.$inferInsert | undefined;
  if (rnd() < 0.32) {
    const email = rnd() < 0.3;
    const interest = weighted<"newsletter" | "course" | "one_on_one">([["newsletter", 50], ["course", 30], ["one_on_one", 20]]);
    lead = {
      id: leadId(),
      createdAt: t(sec + 60),
      resultId: rid,
      name: pick(FIRST_NAMES),
      // Obviously synthetic contacts: example.com emails, and numbers in a made-up 90000 block.
      contact: email ? `sample${i}@example.com` : `+9190000${String(10000 + Math.floor(rnd() * 89999))}`,
      contactType: email ? "email" : "whatsapp",
      consent: true,
      consentText: copy.result.consent,
      interest,
      isSample: true,
    };
    ev.push({ ...base, name: "lead_submitted", props: { interest, contact_type: lead.contactType }, createdAt: t(sec + 60) });
    if (rnd() < 0.6) ev.push({ ...base, name: "cta_click", props: { cta: interest }, createdAt: t(sec + 90) });
  }
  return { ev, quiz, lead };
}

async function insertBatched<T>(rows: T[], insert: (chunk: T[]) => Promise<unknown>) {
  for (let i = 0; i < rows.length; i += BATCH) await insert(rows.slice(i, i + BATCH));
}

async function main() {
  const db = scriptDb();
  console.log("Clearing previous sample rows…");
  await db.delete(schema.events).where(eq(schema.events.isSample, true));
  await db.delete(schema.leads).where(eq(schema.leads.isSample, true));
  await db.delete(schema.quizResults).where(eq(schema.quizResults.isSample, true));

  const events: (typeof schema.events.$inferInsert)[] = [];
  const quizzes: (typeof schema.quizResults.$inferInsert)[] = [];
  const leads: (typeof schema.leads.$inferInsert)[] = [];
  for (let i = 0; i < SESSIONS; i++) {
    const s = buildSession(i);
    events.push(...s.ev);
    if (s.quiz) quizzes.push(s.quiz);
    if (s.lead) leads.push(s.lead);
  }

  // Parents before children (leads reference results).
  await insertBatched(quizzes, (c) => db.insert(schema.quizResults).values(c));
  await insertBatched(leads, (c) => db.insert(schema.leads).values(c));
  await insertBatched(events, (c) => db.insert(schema.events).values(c));

  console.log(`Seeded SAMPLE data: ${SESSIONS} sessions, ${events.length} events, ${quizzes.length} results, ${leads.length} leads`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
