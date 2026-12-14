"use client";

import { useActionState, useState } from "react";
import { submitLead, type LeadFormState } from "@/actions/submitLead";
import { CTAS } from "@/config/ctas";
import { copy } from "@/config/copy";
import { inputClass, primaryButton } from "./ui";

const initial: LeadFormState = {};

function Err({ id, msg }: { id: string; msg?: string }) {
  return msg ? (
    <p id={id} role="alert" className="text-sm text-band-survival">
      {msg}
    </p>
  ) : null;
}

export function LeadForm({ resultId }: { resultId: string }) {
  const [state, action, pending] = useActionState(submitLead, initial);
  const [type, setType] = useState(state.values?.contactType === "email" ? "email" : "whatsapp");
  const e = state.errors ?? {};
  const v = state.values;

  return (
    <section className="rounded-2xl bg-surface p-4" aria-labelledby="lead-h">
      <h2 id="lead-h" className="text-xl font-semibold">
        {copy.result.leadHeading}
      </h2>
      <p className="mt-1 text-sm text-text-muted">{copy.result.leadIntro}</p>

      <form action={action} className="mt-4 grid gap-4" noValidate={false}>
        <input type="hidden" name="resultId" value={resultId} />

        <label className="grid gap-1.5 text-sm">
          Your name
          <input
            name="name"
            required
            maxLength={80}
            autoComplete="given-name"
            defaultValue={v?.name}
            className={inputClass}
            aria-invalid={!!e.name}
            aria-describedby={e.name ? "err-name" : undefined}
          />
          <Err id="err-name" msg={e.name} />
        </label>

        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm">How should we reach you?</legend>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["whatsapp", "WhatsApp"],
                ["email", "Email"],
              ] as const
            ).map(([val, label]) => (
              <label
                key={val}
                className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-surface-2 px-4 has-[:checked]:border-lime has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lime"
              >
                <input
                  type="radio"
                  name="contactType"
                  value={val}
                  checked={type === val}
                  onChange={() => setType(val)}
                  className="accent-lime"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="grid gap-1.5 text-sm">
          {type === "whatsapp" ? "WhatsApp number (10 digits)" : "Email address"}
          <input
            name="contact"
            required
            maxLength={120}
            type={type === "email" ? "email" : "tel"}
            inputMode={type === "email" ? "email" : "numeric"}
            autoComplete={type === "email" ? "email" : "tel-national"}
            placeholder={type === "email" ? "you@example.com" : "98765 43210"}
            defaultValue={v?.contact}
            className={inputClass}
            aria-invalid={!!e.contact}
            aria-describedby={e.contact ? "err-contact" : undefined}
          />
          <Err id="err-contact" msg={e.contact} />
        </label>

        <fieldset className="grid gap-2">
          <legend className="mb-1 text-sm">What would you like to hear about?</legend>
          {CTAS.map((c, i) => (
            <label
              key={c.id}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-surface-2 px-4 py-2 has-[:checked]:border-lime has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lime"
            >
              <input
                type="radio"
                name="interest"
                value={c.id}
                required
                defaultChecked={v ? v.interest === c.id : i === 0}
                className="accent-lime"
              />
              <span>
                {c.label}
                <span className="block text-xs text-text-muted">{c.description}</span>
              </span>
            </label>
          ))}
          <Err id="err-interest" msg={e.interest} />
        </fieldset>

        {/* Deliberately unticked: consent must be an explicit action. */}
        <div className="grid gap-1.5">
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input
              type="checkbox"
              name="consent"
              required
              defaultChecked={false}
              className="mt-0.5 h-6 w-6 shrink-0 accent-lime"
              aria-invalid={!!e.consent}
              aria-describedby={e.consent ? "err-consent" : undefined}
            />
            <span>{copy.result.consent}</span>
          </label>
          <Err id="err-consent" msg={e.consent} />
        </div>

        <Err id="err-form" msg={e.form} />
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving…" : "Send my details"}
        </button>
      </form>
    </section>
  );
}
