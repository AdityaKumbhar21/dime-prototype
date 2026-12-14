"use server";

import { redirect } from "next/navigation";
import { checkPassword, endSession, startSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";

export interface LoginState {
  error?: string;
}

export async function adminLogin(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!(await rateLimit("admin_login", 5, 900))) {
    return { error: "Too many attempts. Try again in a few minutes." };
  }
  const password = formData.get("password");
  if (typeof password !== "string" || password.length === 0 || password.length > 200) {
    return { error: "Enter the admin password." };
  }
  let ok = false;
  try {
    ok = checkPassword(password);
    if (ok) await startSession();
  } catch (err) {
    // Misconfigured env (e.g. weak/missing ADMIN_PASSWORD or AUTH_SECRET): fail closed.
    console.error("admin login unavailable", err);
    return { error: "Admin login isn't configured correctly on the server." };
  }
  if (!ok) return { error: "Wrong password." };
  redirect("/admin");
}

export async function adminLogout(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}
