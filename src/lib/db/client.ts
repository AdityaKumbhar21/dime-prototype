import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { env } from "../env";

let _db: ReturnType<typeof create> | undefined;

function create() {
  return drizzle(neon(env.databaseUrl()), { schema });
}

/** Lazy singleton so importing this file never needs a live DB (e.g. during build). */
export function getDb() {
  return (_db ??= create());
}
