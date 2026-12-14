import "server-only";
import { z } from "zod";

/**
 * Each variable is validated lazily, where it is used, so a missing admin secret
 * can't break public pages. Secrets are never prefixed NEXT_PUBLIC_.
 */
function read<T extends z.ZodType>(name: string, schema: T): z.output<T> {
  const parsed = schema.safeParse(process.env[name]);
  if (!parsed.success) {
    const why = parsed.error.issues.map((i) => i.message).join("; ");
    throw new Error(`Invalid environment variable ${name}: ${why}`);
  }
  return parsed.data;
}

export const env = {
  databaseUrl: () => read("DATABASE_URL", z.string().min(1, "is required")),
  adminPassword: () => read("ADMIN_PASSWORD", z.string().min(8, "must be at least 8 characters")),
  authSecret: () => read("AUTH_SECRET", z.string().min(32, "must be at least 32 characters")),
  siteUrl: () => read("NEXT_PUBLIC_SITE_URL", z.url().default("http://localhost:3000")),
  showSampleBanner: () =>
    read("SHOW_SAMPLE_DATA_BANNER", z.enum(["true", "false"]).default("false")) === "true",
};
