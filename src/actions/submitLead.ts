"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { customAlphabet } from "nanoid";
import { copy } from "@/config/copy";
import { getDb } from "@/lib/db/client";
import { leads, quizResults } from "@/lib/db/schema";
import { recordEvent } from "@/lib/eventsServer";
import { rateLimit } from "@/lib/rateLimit";
import { checkContact, SubmitLeadSchema } from "@/lib/validation";

const newId = customAlphabet("abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789", 12);

type Field = "name" | "contact" | "interest" | "consent" | "form";

export interface LeadFormState {
  errors?: Partial<Record<Field, string>>;
  /** Echoed back so a failed submit doesn't wipe what the user typed. Never includes consent. */
  values?: { name: string; contact: string; contactType: string; interest: string };
}

const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
};

/**
 * Saves a lead only with explicit consent. Works as a plain HTML form (no JS needed):
 * on success it redirects back to the result page, which then shows the CTAs.
 */
export async function submitLead(_prev: LeadFormState, formData: FormData): Promise<LeadFormState> {
  const values = {
    name: str(formData, "name"),
    contact: str(formData, "contact"),
    contactType: str(formData, "contactType"),
    interest: str(formData, "interest"),
  };

  const parsed = SubmitLeadSchema.safeParse({
    resultId: str(formData, "resultId"),
    ...values,
    consent: formData.get("consent") === "on", // unticked by default; must be true
  });

  if (!parsed.success) {
    const errors: LeadFormState["errors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      const field: Field =
        key === "name" || key === "contact" || key === "interest" || key === "consent"
          ? key
          : key === "contactType"
            ? "contact"
            : "form";
      errors[field] ??= issue.message;
    }
    // Zod skips the contact check when another field fails, so run it separately
    // and the user sees every problem at once.
    if (!errors.contact && values.contactType) {
      const c = checkContact(values.contactType, values.contact);
      if (!c.ok) errors.contact = c.message;
    }
    return { errors, values };
  }

  const lead = parsed.data;

  if (!(await rateLimit("lead", 5, 3600))) {
    return { errors: { form: "Too many attempts. Please try again later." }, values };
  }

  try {
    const [result] = await getDb()
      .select({ id: quizResults.id, sessionId: quizResults.sessionId, source: quizResults.source })
      .from(quizResults)
      .where(eq(quizResults.id, lead.resultId))
      .limit(1);
    if (!result) return { errors: { form: "We couldn't find your result." }, values };

    const inserted = await getDb()
      .insert(leads)
      .values({
        id: newId(),
        resultId: lead.resultId,
        name: lead.name,
        contact: lead.contact,
        contactType: lead.contactType,
        consent: true,
        consentText: copy.result.consent, // exact text shown, for audit (server-side constant)
        interest: lead.interest,
      })
      .onConflictDoNothing({ target: leads.resultId }) // one lead per result
      .returning({ id: leads.id });

    if (inserted.length > 0) {
      await recordEvent({
        name: "lead_submitted",
        sessionId: result.sessionId ?? undefined,
        source: result.source ?? undefined,
        props: { interest: lead.interest, contact_type: lead.contactType },
      });
    }
  } catch (err) {
    console.error("submitLead failed", err);
    return { errors: { form: "We couldn't save your details. Please try again." }, values };
  }

  redirect(`/result/${lead.resultId}?done=1`);
}
