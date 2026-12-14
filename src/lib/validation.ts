import { z } from "zod";
import type { Answers } from "@/config/actions";
import { INTERESTS } from "@/config/ctas";
import { QUESTIONS } from "@/config/questions";
import { isSkipped } from "@/lib/scoring/scoreAnswers";

/** Every question id maps to an enum of its valid option ids, built from config. */
const answerShape = Object.fromEntries(
  QUESTIONS.map((q) => {
    const ids = q.options.map((o) => o.id) as [string, ...string[]];
    return [q.id, z.enum(ids).optional()];
  }),
);

/**
 * Validates quiz answers: unknown questions or options are rejected, every
 * non-skipped question must be answered, and answers to skipped questions are dropped.
 */
export const AnswersSchema = z
  .strictObject(answerShape)
  .transform((raw, ctx): Answers => {
    const given: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw)) if (v !== undefined) given[k] = v;

    const clean: Record<string, string> = {};
    for (const q of QUESTIONS) {
      if (isSkipped(q, given)) continue; // ignore anything sent for a skipped question
      const v = given[q.id];
      if (v === undefined) {
        ctx.addIssue({ code: "custom", path: [q.id], message: "Missing answer" });
        continue;
      }
      clean[q.id] = v;
    }
    return clean;
  });

const SESSION_ID = z
  .string()
  .regex(/^[A-Za-z0-9_-]{8,64}$/)
  .optional()
  .catch(undefined); // a malformed tracking id must never block a user
const SOURCE = z
  .string()
  .trim()
  .max(40)
  .regex(/^[A-Za-z0-9_.-]*$/)
  .optional()
  .catch(undefined); // a malformed source must never block a user

export const SubmitQuizSchema = z.object({
  answers: AnswersSchema,
  source: SOURCE,
  sessionId: SESSION_ID,
});

export const IdSchema = z.string().regex(/^[A-Za-z0-9_-]{10}$/);

/** Accepts +91 / 0 prefixes and spaces; returns E.164 (+91XXXXXXXXXX) or null. */
export function normalisePhone(input: string): string | null {
  const digits = input.replace(/[\s\-()]/g, "").replace(/^\+?91/, "").replace(/^0/, "");
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}

export type ContactCheck = { ok: true; value: string } | { ok: false; message: string };

/** Validates and normalises a contact: +91XXXXXXXXXX for WhatsApp, lowercase for email. */
export function checkContact(type: string, raw: string): ContactCheck {
  if (type === "whatsapp") {
    const phone = normalisePhone(raw);
    return phone
      ? { ok: true, value: phone }
      : { ok: false, message: "Enter a valid 10-digit Indian mobile number" };
  }
  const email = z.email().safeParse(raw.trim().toLowerCase());
  return email.success
    ? { ok: true, value: email.data }
    : { ok: false, message: "Enter a valid email address" };
}

export const SubmitLeadSchema = z
  .object({
    resultId: IdSchema,
    name: z.string().trim().min(1, "Please enter your name").max(80),
    contactType: z.enum(["whatsapp", "email"]),
    contact: z.string().trim().min(1, "Please enter your contact").max(120),
    interest: z.enum(INTERESTS, { error: "Please pick a topic" }),
    consent: z.literal(true, { error: "Please tick the consent box to continue" }),
  })
  .transform((v, ctx) => {
    const c = checkContact(v.contactType, v.contact);
    if (!c.ok) {
      ctx.addIssue({ code: "custom", path: ["contact"], message: c.message });
      return z.NEVER;
    }
    return { ...v, contact: c.value };
  });

export const EVENT_NAMES = [
  "landing_view",
  "quiz_start",
  "question_answered",
  "quiz_complete",
  "lead_submitted",
  "cta_click",
  "share_click",
] as const;

export const EventSchema = z.object({
  name: z.enum(EVENT_NAMES),
  sessionId: SESSION_ID,
  source: SOURCE,
  props: z
    .record(z.string().max(40), z.union([z.string().max(100), z.number(), z.boolean(), z.null()]))
    .optional(),
});
