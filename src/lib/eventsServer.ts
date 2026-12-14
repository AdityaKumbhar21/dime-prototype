import "server-only";
import { getDb } from "@/lib/db/client";
import { events } from "@/lib/db/schema";

export interface ServerEvent {
  name: string;
  sessionId?: string | undefined;
  source?: string | undefined;
  props?: Record<string, string | number | boolean | null> | undefined;
}

export async function recordEvent(e: ServerEvent): Promise<void> {
  await getDb()
    .insert(events)
    .values({
      name: e.name,
      sessionId: e.sessionId ?? null,
      source: e.source ?? null,
      props: e.props ?? null,
    });
}
