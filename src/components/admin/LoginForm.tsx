"use client";

import { useActionState } from "react";
import { adminLogin, type LoginState } from "@/actions/adminAuth";
import { inputClass, primaryButton } from "@/components/ui";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(adminLogin, {});
  return (
    <form action={action} className="grid gap-4">
      <label className="grid gap-1.5 text-sm">
        Password
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
          aria-invalid={!!state.error}
          aria-describedby={state.error ? "login-err" : undefined}
        />
      </label>
      {state.error && (
        <p id="login-err" role="alert" className="text-sm text-band-survival">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
